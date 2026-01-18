const service = require("./schedule.service");
const fs = require("fs");

const { createTransporter } = require("../../config/mailer");
const userService = require("../user/user.service");

exports.createSchedule = async (req, res) => {
  const schedule = await service.create({
    ...req.body,
    userId: req.user.id,
  });
  res.json(schedule);
};

exports.getSchedules = async (req, res) => {
  const schedules = await service.listByUser(req.user.id);
  res.json(schedules);
};

exports.sendNow = async (req, res) => {
  try {
    const { id } = req.params;
    const schedule = await service.getById(id);

    if (!schedule) {
      return res.status(404).json({ message: "Schedule not found" });
    }

    const user = await userService.getById(schedule.user_id);
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const transporter = createTransporter(user);

    await transporter.sendMail({
      from: schedule.from_email,
      to: schedule.to_emails.join(","),
      subject: schedule.subject,
      text: schedule.message,
      attachments: schedule.attachment_path
        ? [
            {
              filename: schedule.attachment_path.split("/").pop(),
              content: fs.createReadStream(schedule.attachment_path),
            },
          ]
        : [],
    });

    await service.markSent(schedule.id);

    res.json({ message: "Email sent successfully (manual test)" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.updateStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!["ACTIVE", "INACTIVE"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  const updated = await service.updateStatus(id, status);
  res.json(updated);
};
