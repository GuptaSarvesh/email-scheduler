const router = require("express").Router();
const controller = require("./schedule.controller");

router.post("/", controller.createSchedule);
router.get("/", controller.getSchedules);
router.post("/:id/send-now", controller.sendNow);
router.patch("/:id/status", controller.updateStatus);

module.exports = router;
