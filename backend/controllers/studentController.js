const path = require("path");
const fs = require("fs");
const User = require("../models/User");

// ─── Get all students (management only) ───────────────────────────────────────
// GET /api/students?search=&course=&branch=
const getStudents = async (req, res) => {
  try {
    const { search, course, branch } = req.query;
    const query = { role: "student", isRegistered: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { enrollmentNumber: { $regex: search, $options: "i" } },
      ];
    }
    if (course) query.course = course;
    if (branch) query.branch = branch;

    const students = await User.find(query)
      .select("name enrollmentNumber course branch status institute")
      .sort({ name: 1 })
      .lean();

    res.status(200).json({ success: true, students });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch students." });
  }
};

// ─── Toggle student status (management only) ──────────────────────────────────
// PATCH /api/students/:id/status
const toggleStudentStatus = async (req, res) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: "student" });

    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found." });
    }

    student.status = student.status === "Blocked" ? "Active" : "Blocked";
    await student.save();

    res.status(200).json({
      success: true,
      message: `Student ${student.status === "Blocked" ? "blocked" : "activated"} successfully.`,
      status: student.status,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to update status." });
  }
};

// ─── Upload/update resume (student only) ─────────────────────────────────────
// POST /api/students/resume
const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Please upload a file." });
    }

    // Delete old resume if exists
    if (req.user.resumePath) {
      const oldPath = path.join(__dirname, "../uploads/resumes", req.user.resumePath);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    req.user.resumePath = req.file.filename;
    await req.user.save();

    res.status(200).json({
      success: true,
      message: "Resume uploaded successfully.",
      fileName: req.file.originalname,
      filePath: req.file.filename,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to upload resume." });
  }
};

// ─── Download resume ─────────────────────────────────────────────────────────
// GET /api/students/resume/download
const downloadResume = async (req, res) => {
  try {
    const student = req.user;

    if (!student.resumePath) {
      return res.status(404).json({ success: false, message: "No resume uploaded." });
    }

    const filePath = path.join(__dirname, "../uploads/resumes", student.resumePath);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: "Resume file not found." });
    }

    res.download(filePath, `Resume_${student.name}.pdf`);
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to download resume." });
  }
};

module.exports = { getStudents, toggleStudentStatus, uploadResume, downloadResume };
