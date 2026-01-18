require("dotenv").config();
const express = require("express");
const cors = require("cors");

require("./config/db");
require("./scheduler/cron");

const app = express();

app.use(cors());
app.use(express.json());

const authMiddleware = require("./middleware/auth.middleware");

app.use("/api/auth", require("./modules/auth/auth.routes"));
app.use(
  "/api/schedules",
  authMiddleware,
  require("./modules/schedule/schedule.routes")
);

app.use("/api/users", require("./modules/user/user.routes"));

app.get("/health", (req, res) => {
  res.json({ status: "Backend is running" });
});

app.listen(process.env.PORT, () => {
  console.log(`Backend running on port ${process.env.PORT}`);
});
