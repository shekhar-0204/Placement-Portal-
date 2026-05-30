const path = require("path");
const fs = require("fs");
const Offer = require("../models/Offer");
const User = require("../models/User");

// ─── Upload offer letter (placement only) ─────────────────────────────────────
// POST /api/offers  (multipart/form-data)
const uploadOffer = async (req, res) => {
  try {
    const { enrollmentNumber } = req.body;

    if (!enrollmentNumber) {
      return res.status(400).json({ success: false, message: "Enrollment number is required." });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: "Please upload a file." });
    }

    // Find the student
    const student = await User.findOne({
      role: "student",
      enrollmentNumber: enrollmentNumber.trim().toUpperCase(),
    });

    if (!student) {
      // Clean up uploaded file
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ success: false, message: `No student found with enrollment: ${enrollmentNumber}` });
    }

    const offer = await Offer.create({
      student: student._id,
      enrollmentNumber: student.enrollmentNumber,
      originalName: req.file.originalname,
      filePath: req.file.filename,
      uploadedBy: req.user._id,
    });

    res.status(201).json({ success: true, message: "Offer letter uploaded successfully.", offer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to upload offer." });
  }
};

// ─── Get my offer letters (student only) ──────────────────────────────────────
// GET /api/offers/my
const getMyOffers = async (req, res) => {
  try {
    const offers = await Offer.find({ student: req.user._id }).sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, offers });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch offers." });
  }
};

// ─── Download offer file ───────────────────────────────────────────────────────
// GET /api/offers/download/:id
const downloadOffer = async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id);

    if (!offer) {
      return res.status(404).json({ success: false, message: "Offer not found." });
    }

    // Student can only download their own
    if (req.user.role === "student" && offer.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }

    const filePath = path.join(__dirname, "../uploads/offers", offer.filePath);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: "File not found on server." });
    }

    res.download(filePath, offer.originalName);
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to download offer." });
  }
};

module.exports = { uploadOffer, getMyOffers, downloadOffer };
