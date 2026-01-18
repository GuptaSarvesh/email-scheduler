const db = require("../../config/db");
const bcrypt = require("bcrypt");

exports.register = async ({ name, email, password, company_name }) => {
  const hashedPassword = await bcrypt.hash(password, 10);

  const { rows } = await db.query(
    `INSERT INTO users
     (name, email, password, role, company_name)
     VALUES ($1, $2, $3, 'EMPLOYEE', $4)
     RETURNING id, name, email, role, company_name`,
    [name, email, hashedPassword, company_name]
  );

  return rows[0];
};

exports.login = async ({ email, password }) => {
  const { rows } = await db.query(`SELECT * FROM users WHERE email = $1`, [
    email,
  ]);

  if (!rows.length) {
    throw new Error("Invalid email or password");
  }

  const user = rows[0];
  const isValid = await bcrypt.compare(password, user.password);

  if (!isValid) {
    throw new Error("Invalid email or password");
  }

  return user;
};
