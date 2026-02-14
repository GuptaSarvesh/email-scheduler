const router = require("express").Router();
const controller = require("./schedule.controller");
const auth = require("../../middleware/auth.middleware");

router.post("/", auth, controller.createSchedule);
router.get("/", auth, controller.getSchedules);
router.post("/:id/send-now", auth, controller.sendNow);
router.put("/:id", auth, controller.updateSchedule);
router.delete("/:id", auth, controller.deleteSchedule);
router.patch("/:id/status", auth, controller.updateStatus);

module.exports = router;
