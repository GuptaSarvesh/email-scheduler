const bcrypt = require("bcrypt");
const db = require("../../config/db");

exports.adminExists = async () => {
  const { rows } = await db.query(
    `SELECT 1 FROM users WHERE role = 'ADMIN' LIMIT 1`
  );
  return rows.length > 0;
};

exports.createAdmin = async ({ name, email, password, company_name }) => {
  const hashedPassword = await bcrypt.hash(password, 10);

  const { rows } = await db.query(
    `INSERT INTO users
     (name, email, password, role, company_name)
     VALUES ($1, $2, $3, 'ADMIN', $4)
     RETURNING id, name, email, role, company_name`,
    [name, email, hashedPassword, company_name]
  );

  return rows[0];
};

exports.getById = async (id) => {
  const { rows } = await db.query(
    `SELECT id, name, email, role, company_name,
            email_provider, smtp_user, smtp_pass
     FROM users
     WHERE id = $1`,
    [id]
  );
  return rows[0];
};

exports.updateEmailSettings = async (
  userId,
  { email_provider, smtp_user, smtp_pass }
) => {
  const { rows } = await db.query(
    `UPDATE users
     SET email_provider = $2,
         smtp_user = $3,
         smtp_pass = $4
     WHERE id = $1
     RETURNING id, email_provider, smtp_user`,
    [userId, email_provider, smtp_user, smtp_pass]
  );
  return rows[0];
};

exports.listByCompany = async (company_name) => {
  const { rows } = await db.query(
    `SELECT id, name, email, role
     FROM users
     WHERE company_name = $1`,
    [company_name]
  );
  return rows;
};
