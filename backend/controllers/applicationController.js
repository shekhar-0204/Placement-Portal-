const Application = require("../models/Application");
const Job = require("../models/Job");
const User = require("../models/User");

// ─── Apply to a job (student only) ───────────────────────────────────────────
// POST /api/applications
const applyJob = async (req, res) => {
  try {
    const { jobId } = req.body;

    if (!jobId) {
      return res.status(400).json({ success: false, message: "Job ID is required." });
    }

    // Check student status
    if (req.user.status === "Blocked") {
      return res.status(403).json({ success: false, message: "You are blocked by management. Cannot apply." });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found." });
    }

    // Check deadline
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (new Date(job.deadline) < today) {
      return res.status(400).json({ success: false, message: "Application deadline has passed." });
    }

    // Check duplicate application
    const existing = await Application.findOne({ student: req.user._id, job: jobId });
    if (existing) {
      return res.status(400).json({ success: false, message: "You have already applied for this job." });
    }

    const application = await Application.create({
      student: req.user._id,
      enrollmentNumber: req.user.enrollmentNumber,
      job: jobId,
      company: job.company,
      role: job.role,
      status: "Pending",
    });

    res.status(201).json({ success: true, message: "Application submitted successfully.", application });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to apply." });
  }
};

// ─── Get applications ─────────────────────────────────────────────────────────
// GET /api/applications
// Student → own applications; Placement → all applications
const getApplications = async (req, res) => {
  try {
    let applications;

    if (req.user.role === "student") {
      applications = await Application.find({ student: req.user._id })
        .sort({ createdAt: -1 })
        .lean();
    } else {
      // placement or management → all
      applications = await Application.find()
        .populate("student", "name enrollmentNumber course branch")
        .sort({ createdAt: -1 })
        .lean();
    }

    res.status(200).json({ success: true, applications });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch applications." });
  }
};

// ─── Update application status (placement only) ───────────────────────────────
// PATCH /api/applications/:id
const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["Pending", "Shortlisted", "Rejected"];

    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value." });
    }

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!application) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }

    res.status(200).json({ success: true, message: "Status updated.", application });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to update status." });
  }
};

// ─── Delete an application (placement only) ───────────────────────────────────
// DELETE /api/applications/:id
const deleteApplication = async (req, res) => {
  try {
    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }
    res.status(200).json({ success: true, message: "Application deleted." });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to delete application." });
  }
};

module.exports = { applyJob, getApplications, updateStatus, deleteApplication };
