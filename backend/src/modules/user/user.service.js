const db = require("../../config/db");
const bcrypt = require("bcrypt");

exports.superAdminExists = async () => {
  const r = await db.query(
    "SELECT 1 FROM users WHERE role='SUPER_ADMIN' LIMIT 1"
  );
  return r.rows.length > 0;
};

exports.createSuperAdmin = async ({ name, email, password }) => {
  const hash = await bcrypt.hash(password, 10);
  const r = await db.query(
    `INSERT INTO users (name,email,password,role)
     VALUES ($1,$2,$3,'SUPER_ADMIN')
     RETURNING id,email,role`,
    [name, email, hash]
  );
  return r.rows[0];
};

exports.createCompanyUser = async (
  company_id,
  { name, email, password, role }
) => {
  const hash = await bcrypt.hash(password, 10);
  const r = await db.query(
    `INSERT INTO users
     (company_id,name,email,password,role)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING id,email,role`,
    [company_id, name, email, hash, role]
  );
  return r.rows[0];
};

exports.listCompanyUsers = async (company_id) => {
  const r = await db.query(
    "SELECT id,name,email,role FROM users WHERE company_id=$1",
    [company_id]
  );
  return r.rows;
};
