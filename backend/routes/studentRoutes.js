const express = require("express");
const router = express.Router();
const { getStudents, toggleStudentStatus, uploadResume, downloadResume } = require("../controllers/studentController");
const { protect, authorize } = require("../middleware/auth");
const { uploadResume: multerResume } = require("../middleware/upload");

// Management: list and filter students
router.get("/", protect, authorize("management"), getStudents);

// Management: block/activate
router.patch("/:id/status", protect, authorize("management"), toggleStudentStatus);

// Student: upload resume
router.post("/resume", protect, authorize("student"), multerResume.single("resume"), uploadResume);

// Student: download own resume
router.get("/resume/download", protect, authorize("student"), downloadResume);

module.exports = router;
