const router = require("express").Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const {
    createProduce,
    getAllProduce,
    updateProduce,
    deleteProduce
} = require("../controllers/produceController");

// Only Manager can create procurement
router.post(
    "/",
    authMiddleware,
    roleMiddleware(["manager"]),
    createProduce
);

// All logged in users can view stock
router.get("/", authMiddleware, getAllProduce);

// Only Manager can edit/delete produce records
router.put(
    "/:id",
    authMiddleware,
    roleMiddleware(["manager"]),
    updateProduce
);

router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware(["manager"]),
    deleteProduce
);

module.exports = router;
