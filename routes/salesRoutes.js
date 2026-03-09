const router = require("express").Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const {
    createSale,
    createCreditSale
} = require("../controllers/saleController");

// Manager & Sales Agent can sell
router.post(
    "/",
    authMiddleware,
    roleMiddleware(["manager", "sales_agent"]),
    createSale
);

router.post(
    "/credit",
    authMiddleware,
    roleMiddleware(["manager", "sales_agent"]),
    createCreditSale
);

module.exports = router;