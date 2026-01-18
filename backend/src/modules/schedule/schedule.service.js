const db = require("../../config/db");

exports.create = async (data) => {
  const { rows } = await db.query(
    `INSERT INTO email_schedules
     (user_id, from_email, to_emails, subject, message,
      attachment_path, weekday, send_time, status, email_provider)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
     RETURNING *`,
    [
      data.userId,
      data.fromEmail,
      data.toEmails,
      data.subject,
      data.message,
      data.attachmentPath,
      data.weekday,
      data.sendTime,
      data.status || "ACTIVE",
      data.emailProvider || "ZOHO",
    ]
  );
  return rows[0];
};

exports.listByUser = async (userId) => {
  const { rows } = await db.query(
    `SELECT * FROM email_schedules
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );
  return rows;
};

exports.findDue = async (weekday, time) => {
  const { rows } = await db.query(
    `SELECT * FROM email_schedules
     WHERE status = 'ACTIVE'
     AND weekday = $1
     AND date_trunc('minute', send_time) = $2::time`,
    [weekday, time]
  );
  return rows;
};

exports.markSent = async (id) => {
  await db.query(
    `UPDATE email_schedules SET last_sent_at = NOW() WHERE id = $1`,
    [id]
  );
};

exports.getById = async (id) => {
  const { rows } = await db.query(
    `SELECT * FROM email_schedules WHERE id = $1`,
    [id]
  );
  return rows[0];
};

exports.updateStatus = async (id, status) => {
  const { rows } = await db.query(
    `UPDATE email_schedules
     SET status = $2
     WHERE id = $1
     RETURNING *`,
    [id, status]
  );
  return rows[0];
};
