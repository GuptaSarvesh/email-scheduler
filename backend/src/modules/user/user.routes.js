const router = require("express").Router();
const controller = require("./user.controller");
const auth = require("../../middleware/auth.middleware");

router.get("/me", auth, controller.getProfile);
router.put("/email-settings", auth, controller.updateEmailSettings);
router.get("/", auth, controller.listUsers);
router.post("/admin", auth, controller.createAdmin);
router.post("/bootstrap-admin", controller.bootstrapAdmin);

module.exports = router;
