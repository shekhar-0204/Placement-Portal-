const Job = require("../models/Job");

// ─── Get all active jobs (not expired) ────────────────────────────────────────
// GET /api/jobs
const getJobs = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const jobs = await Job.find({ deadline: { $gte: today } })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({ success: true, jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch jobs." });
  }
};

// ─── Get ALL jobs including expired (for placement/management) ─────────────────
// GET /api/jobs/all
const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch jobs." });
  }
};

// ─── Add a new job ─────────────────────────────────────────────────────────────
// POST /api/jobs  (placement only)
const addJob = async (req, res) => {
  try {
    const { company, role, eligibility, deadline, package: pkg } = req.body;

    if (!company || !role || !eligibility || !deadline) {
      return res.status(400).json({ success: false, message: "All job fields are required." });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadlineDate = new Date(deadline);
    if (deadlineDate < today) {
      return res.status(400).json({ success: false, message: "Deadline cannot be a past date." });
    }

    const job = await Job.create({
      company,
      role,
      eligibility,
      deadline: deadlineDate,
      package: pkg || "",
      postedBy: req.user._id,
    });

    res.status(201).json({ success: true, message: "Job added successfully.", job });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to add job." });
  }
};

// ─── Delete a job ─────────────────────────────────────────────────────────────
// DELETE /api/jobs/:id  (placement only)
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found." });
    }
    res.status(200).json({ success: true, message: "Job deleted successfully." });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to delete job." });
  }
};

module.exports = { getJobs, getAllJobs, addJob, deleteJob };
