const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// pool
//   .query("SELECT 1")
//   .then(() => console.log("PostgreSQL connected"))
//   .catch((err) => console.error(err));

pool
  .connect()
  .then(() => console.log("PostgreSQL connected"))
  .catch((err) => {
    console.error("PostgreSQL connection failed", err);
    process.exit(1);
  });

module.exports = pool;
