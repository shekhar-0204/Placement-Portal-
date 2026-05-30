const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure upload directories exist
const resumeDir = path.join(__dirname, "../uploads/resumes");
const offerDir = path.join(__dirname, "../uploads/offers");
if (!fs.existsSync(resumeDir)) fs.mkdirSync(resumeDir, { recursive: true });
if (!fs.existsSync(offerDir)) fs.mkdirSync(offerDir, { recursive: true });

// Storage for resumes
const resumeStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, resumeDir),
  filename: (req, file, cb) => {
    const unique = `${req.user._id}_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, unique);
  },
});

// Storage for offer letters
const offerStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, offerDir),
  filename: (req, file, cb) => {
    const unique = `offer_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, unique);
  },
});

// File filter — allow pdf, jpg, png
const fileFilter = (req, file, cb) => {
  const allowed = /pdf|jpg|jpeg|png/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);
  if (ext && mime) return cb(null, true);
  cb(new Error("Only PDF, JPG, PNG files are allowed."));
};

const uploadResume = multer({
  storage: resumeStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter,
});

const uploadOffer = multer({
  storage: offerStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter,
});

module.exports = { uploadResume, uploadOffer };
