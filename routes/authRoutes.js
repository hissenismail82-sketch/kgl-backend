const router = require("express").Router();
const { renderLoginPage, register, login } = require("../controllers/authController");

router.get("/", renderLoginPage);
router.post("/register", register);
router.post("/", login);

module.exports = router;