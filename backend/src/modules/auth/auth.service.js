const db = require("../../config/db");
const bcrypt = require("bcrypt");

exports.registerCompany = async ({ company_name, name, email, password }) => {
  const hashed = await bcrypt.hash(password, 10);

  const companyRes = await db.query(
    "INSERT INTO companies (name) VALUES ($1) RETURNING id, name",
    [company_name],
  );

  const company = companyRes.rows[0];

  const userRes = await db.query(
    `INSERT INTO users 
     (company_id, name, email, password, role)
     VALUES ($1,$2,$3,$4,'COMPANY_ADMIN')
     RETURNING id, email, role, company_id`,
    [company.id, name, email, hashed],
  );

  return {
    ...userRes.rows[0],
    company_name: company.name,
  };
};

exports.login = async ({ email, password }) => {
  const { rows } = await db.query(
    `
    SELECT 
      u.id,
      u.email,
      u.password,
      u.role,
      u.company_id,
      c.name AS company_name
    FROM users u
    JOIN companies c ON c.id = u.company_id
    WHERE u.email = $1
    `,
    [email],
  );

  if (!rows.length) throw new Error("Invalid credentials");

  const user = rows[0];
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) throw new Error("Invalid credentials");

  return user;
};
