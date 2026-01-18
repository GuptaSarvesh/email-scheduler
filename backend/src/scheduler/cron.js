const cron = require("node-cron");
const dayjs = require("dayjs");
const fs = require("fs");

const { createTransporter } = require("../config/mailer");
const scheduleService = require("../modules/schedule/schedule.service");
const userService = require("../modules/user/user.service");

cron.schedule("* * * * *", async () => {
  try {
    const now = dayjs();
    const weekday = now.day(); // 0 = Sunday
    const time = now.format("HH:mm:00");

    const schedules = await scheduleService.findDue(weekday, time);

    for (const schedule of schedules) {
      // Prevent duplicate sends on same day
      if (
        schedule.last_sent_at &&
        dayjs(schedule.last_sent_at).isSame(now, "day")
      ) {
        continue;
      }

      // Get user who owns this schedule
      const user = await userService.getById(schedule.user_id);

      if (!user) {
        console.error(`User not found for schedule ${schedule.id}`);
        continue;
      }

      // Create transporter using USER SMTP settings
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

      await scheduleService.markSent(schedule.id);

      console.log(`Email sent (schedule ${schedule.id})`);
    }
  } catch (error) {
    console.error("CRON ERROR:", error);
  }
});
