const User = require("../models/User");
const Job = require("../models/Job");
const Application = require("../models/Application");

// GET /api/stats
const getStats = async (req, res) => {
  try {
    // Total registered students
    const totalStudents = await User.countDocuments({ role: "student", isRegistered: true });

    // All jobs
    const allJobs = await Job.find().lean();
    const totalJobs = allJobs.length;

    // Live jobs (deadline not passed)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const liveJobs = allJobs.filter((j) => new Date(j.deadline) >= today).length;

    // Unique companies
    const uniqueCompanies = new Set(allJobs.map((j) => j.company.toLowerCase())).size;

    // Applications
    const applications = await Application.find().lean();
    const totalApps = applications.length;

    let pending = 0, shortlisted = 0, rejected = 0;
    const placedStudents = new Set();

    applications.forEach((app) => {
      if (app.status === "Shortlisted") {
        shortlisted++;
        placedStudents.add(app.student.toString());
      } else if (app.status === "Rejected") {
        rejected++;
      } else {
        pending++;
      }
    });

    const placed = placedStudents.size;
    const unplaced = Math.max(0, totalStudents - placed);

    res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        placed,
        unplaced,
        totalJobs,
        liveJobs,
        uniqueCompanies,
        totalApps,
        pending,
        shortlisted,
        rejected,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to fetch statistics." });
  }
};

module.exports = { getStats };
