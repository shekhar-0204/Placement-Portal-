const express = require("express");
const router = express.Router();
const { getJobs, getAllJobs, addJob, deleteJob } = require("../controllers/jobController");
const { protect, authorize } = require("../middleware/auth");

// Active jobs for students/all logged in users
router.get("/", protect, getJobs);

// All jobs (including expired) for placement/management
router.get("/all", protect, authorize("placement", "management"), getAllJobs);

// Add job — placement only
router.post("/", protect, authorize("placement"), addJob);

// Delete job — placement only
router.delete("/:id", protect, authorize("placement"), deleteJob);

module.exports = router;
