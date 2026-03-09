const router = require("express").Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const { getAdvancedReport } = require("../controllers/reportController");

// Only Director can view aggregated reports
router.get(
    "/advanced",
    authMiddleware,
    roleMiddleware(["director"]),
    getAdvancedReport
);

module.exports = router;