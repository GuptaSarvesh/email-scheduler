const fs = require("fs");
const path = require("path");
const service = require("./schedule.service");
const userService = require("../user/user.service");
const { createTransporter } = require("../../config/mailer");

exports.createSchedule = async (req, res) => {
  const schedule = await service.create({
    userId: req.user.id,
    companyId: req.user.company_id,
    fromEmail: req.user.email,

    toEmails: req.body.toEmails,
    ccEmails: req.body.ccEmails || [],
    bccEmails: req.body.bccEmails || [],

    subject: req.body.subject,
    message: req.body.message,
    weekday: req.body.weekday,
    sendTime: req.body.send_time,
    status: req.body.status,
    attachmentPath: req.body.attachment_path || null,
  });

  res.json(schedule);
};

exports.getSchedules = async (req, res) => {
  const schedules = await service.listForUser(req.user);
  res.json(schedules);
};

exports.sendNow = async (req, res) => {
  try {
    const schedule = await service.getById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ message: "Schedule not found" });
    }

    // EMPLOYEE permission check
    if (req.user.role === "EMPLOYEE" && schedule.user_id !== req.user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const user = await userService.getById(schedule.user_id);
    const transporter = createTransporter(user);

    /* ---------------- ATTACHMENTS (FOLDER SUPPORT) ---------------- */

    const attachments = [];

    if (schedule.attachment_path) {
      const folderPath = schedule.attachment_path;

      if (!fs.existsSync(folderPath)) {
        return res.status(400).json({ message: "Attachment folder not found" });
      }

      const files = fs.readdirSync(folderPath);

      for (const file of files) {
        const fullPath = path.join(folderPath, file);

        if (fs.statSync(fullPath).isFile()) {
          attachments.push({
            filename: file,
            path: fullPath,
          });
        }
      }
    }

    /* ---------------- SEND EMAIL ---------------- */

    await transporter.sendMail({
      from: schedule.from_email,
      to: schedule.to_emails.join(","),
      cc: schedule.cc_emails?.join(",") || undefined,
      bcc: schedule.bcc_emails?.join(",") || undefined,
      subject: schedule.subject,

      // 🔥 RICH TEXT SUPPORT
      html: schedule.message,

      attachments,
    });

    res.json({ message: "Email sent successfully" });
  } catch (err) {
    console.error("SEND NOW ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.updateSchedule = async (req, res) => {
  const schedule = await service.getById(req.params.id);
  if (!schedule) return res.status(404).json({ message: "Not found" });

  if (req.user.role === "EMPLOYEE" && schedule.user_id !== req.user.id) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const updated = await service.update(req.params.id, req.body);
  res.json(updated);
};

exports.deleteSchedule = async (req, res) => {
  const schedule = await service.getById(req.params.id);
  if (!schedule) return res.status(404).json({ message: "Not found" });

  if (req.user.role === "EMPLOYEE" && schedule.user_id !== req.user.id) {
    return res.status(403).json({ message: "Forbidden" });
  }

  await service.remove(req.params.id);
  res.json({ message: "Deleted" });
};

exports.updateStatus = async (req, res) => {
  const { status } = req.body;
  if (!["ACTIVE", "INACTIVE"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  const updated = await service.updateStatus(req.params.id, status);
  res.json(updated);
};
