const db = require("../../config/db");

exports.create = async (data) => {
  const { rows } = await db.query(
    `INSERT INTO email_schedules
     (company_id, user_id, from_email, to_emails, cc_emails, bcc_emails,
      subject, message, attachment_path, weekday, send_time, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
     RETURNING *`,
    [
      data.companyId,
      data.userId,
      data.fromEmail,
      data.toEmails,
      data.ccEmails || [],
      data.bccEmails || [],
      data.subject,
      data.message,
      data.attachmentPath,
      data.weekday,
      data.sendTime,
      data.status || "ACTIVE",
    ],
  );

  return rows[0];
};

exports.getById = async (id) => {
  const { rows } = await db.query(`SELECT * FROM email_schedules WHERE id=$1`, [
    id,
  ]);
  return rows[0];
};

exports.listForUser = async (user) => {
  if (user.role === "COMPANY_ADMIN") {
    const { rows } = await db.query(
      `SELECT s.*, u.name AS created_by
       FROM email_schedules s
       JOIN users u ON u.id = s.user_id
       WHERE s.company_id = $1
       ORDER BY s.id DESC`,
      [user.company_id],
    );
    return rows;
  }

  const { rows } = await db.query(
    `SELECT s.*, u.name AS created_by
     FROM email_schedules s
     JOIN users u ON u.id = s.user_id
     WHERE s.user_id = $1
     ORDER BY s.id DESC`,
    [user.id],
  );

  return rows;
};

exports.update = async (id, data) => {
  const { rows } = await db.query(
    `UPDATE email_schedules
     SET subject=$2,
         message=$3,
         weekday=$4,
         send_time=$5,
         status=$6,
         cc_emails=$7,
         bcc_emails=$8
     WHERE id=$1
     RETURNING *`,
    [
      id,
      data.subject,
      data.message,
      data.weekday,
      data.sendTime,
      data.status,
      data.ccEmails || [],
      data.bccEmails || [],
    ],
  );
  return rows[0];
};

exports.remove = async (id) => {
  await db.query(`DELETE FROM email_schedules WHERE id=$1`, [id]);
};
