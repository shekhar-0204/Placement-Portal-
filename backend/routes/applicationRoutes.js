const express = require("express");
const router = express.Router();
const { applyJob, getApplications, updateStatus, deleteApplication } = require("../controllers/applicationController");
const { protect, authorize } = require("../middleware/auth");

// Student applies, placement/management views all, student views own
router.post("/", protect, authorize("student"), applyJob);
router.get("/", protect, getApplications);

// Placement only: update status, delete
router.patch("/:id", protect, authorize("placement"), updateStatus);
router.delete("/:id", protect, authorize("placement"), deleteApplication);

module.exports = router;
