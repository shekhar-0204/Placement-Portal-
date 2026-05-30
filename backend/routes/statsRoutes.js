const express = require("express");
const router = express.Router();
const { getStats } = require("../controllers/statsController");
const { protect, authorize } = require("../middleware/auth");

// Management and Placement can view stats
router.get("/", protect, authorize("management", "placement"), getStats);

module.exports = router;
