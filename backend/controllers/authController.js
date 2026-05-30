const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Helper: generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || "7d" });
};

// ─── Register ────────────────────────────────────────────────────────────────
// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { role, password } = req.body;

    if (!role || !password) {
      return res.status(400).json({ success: false, message: "Role and password are required." });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters." });
    }

    let user;

    // ── Student ──────────────────────────────────────────────────────────────
    if (role === "student") {
      const { name, enrollmentNumber, institute, course, branch } = req.body;

      if (!name || !enrollmentNumber) {
        return res.status(400).json({ success: false, message: "Name and Enrollment Number are required." });
      }

      // Find pre-seeded student entry (name + enrollment match)
      user = await User.findOne({
        role: "student",
        enrollmentNumber: enrollmentNumber.trim(),
        name: { $regex: new RegExp(`^${name.trim()}$`, "i") },
      });

      if (!user) {
        return res.status(400).json({
          success: false,
          message: "Invalid student record. Name or Enrollment Number does not match.",
        });
      }

      if (user.isRegistered) {
        return res.status(400).json({ success: false, message: "This enrollment number is already registered." });
      }

      // Update user with additional details
      user.institute = institute || "";
      user.course = course || "";
      user.branch = branch || "";
      user.password = password;
      user.isRegistered = true;
    }

    // ── Placement Staff ───────────────────────────────────────────────────────
    else if (role === "placement") {
      const { staffName, staffEmail, staffMobile, staffId } = req.body;

      if (!staffName || !staffEmail) {
        return res.status(400).json({ success: false, message: "Name and Email are required." });
      }

      user = await User.findOne({
        role: "placement",
        email: staffEmail.trim().toLowerCase(),
        name: { $regex: new RegExp(`^${staffName.trim()}$`, "i") },
      });

      if (!user) {
        return res.status(400).json({
          success: false,
          message: "Invalid placement staff record. Name or Email does not match.",
        });
      }

      if (user.isRegistered) {
        return res.status(400).json({ success: false, message: "This staff account is already registered." });
      }

      user.mobile = staffMobile || "";
      user.staffId = staffId || "";
      user.password = password;
      user.isRegistered = true;
    }

    // ── Management ────────────────────────────────────────────────────────────
    else if (role === "management") {
      const { managementName, managementEmail, managementMobile, managementStaffId } = req.body;

      if (!managementName || !managementEmail) {
        return res.status(400).json({ success: false, message: "Name and Email are required." });
      }

      user = await User.findOne({
        role: "management",
        email: managementEmail.trim().toLowerCase(),
        name: { $regex: new RegExp(`^${managementName.trim()}$`, "i") },
      });

      if (!user) {
        return res.status(400).json({
          success: false,
          message: "Invalid management record. Name or Email does not match.",
        });
      }

      if (user.isRegistered) {
        return res.status(400).json({ success: false, message: "This management account is already registered." });
      }

      user.mobile = managementMobile || "";
      user.staffId = managementStaffId || "";
      user.password = password;
      user.isRegistered = true;
    } else {
      return res.status(400).json({ success: false, message: "Invalid role." });
    }

    await user.save();

    res.status(201).json({ success: true, message: "Registration successful! Please login." });
  } catch (err) {
    console.error("Register Error:", err);
    res.status(500).json({ success: false, message: "Server error during registration." });
  }
};

// ─── Login ────────────────────────────────────────────────────────────────────
// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { role, loginId, password } = req.body;

    if (!role || !loginId || !password) {
      return res.status(400).json({ success: false, message: "All fields are required." });
    }

    let user;

    if (role === "student") {
      user = await User.findOne({ role: "student", enrollmentNumber: loginId.trim() });
    } else if (role === "placement") {
      // Login by name or email
      user = await User.findOne({
        role: "placement",
        $or: [
          { email: loginId.trim().toLowerCase() },
          { name: { $regex: new RegExp(`^${loginId.trim()}$`, "i") } },
        ],
      });
    } else if (role === "management") {
      user = await User.findOne({
        role: "management",
        $or: [
          { email: loginId.trim().toLowerCase() },
          { name: { $regex: new RegExp(`^${loginId.trim()}$`, "i") } },
        ],
      });
    } else {
      return res.status(400).json({ success: false, message: "Invalid role." });
    }

    if (!user || !user.isRegistered || !user.password) {
      return res.status(401).json({ success: false, message: "Invalid credentials. Please register first." });
    }

    if (role === "student" && user.status === "Blocked") {
      return res.status(403).json({ success: false, message: "Your account has been blocked by management." });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials." });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        role: user.role,
        name: user.name,
        enrollmentNumber: user.enrollmentNumber,
        email: user.email,
        institute: user.institute,
        course: user.course,
        branch: user.branch,
        status: user.status,
      },
    });
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ success: false, message: "Server error during login." });
  }
};

// ─── Get current user ─────────────────────────────────────────────────────────
// GET /api/auth/me  (protected)
const getMe = async (req, res) => {
  try {
    res.status(200).json({ success: true, user: req.user });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── Forgot Password ──────────────────────────────────────────────────────────
// POST /api/auth/forgot-password
const forgotPassword = async (req, res) => {
  try {
    const { input } = req.body;
    if (!input) {
      return res.status(400).json({ success: false, message: "Please enter your enrollment number, email, or staff ID." });
    }

    // Search across all fields
    const user = await User.findOne({
      isRegistered: true,
      $or: [
        { enrollmentNumber: input.trim() },
        { email: input.trim().toLowerCase() },
        { staffId: input.trim() },
      ],
    });

    if (!user) {
      return res.status(404).json({ success: false, message: "No account found with that ID." });
    }

    // In production: send email with reset link
    // For demo: just confirm the account exists
    res.status(200).json({
      success: true,
      message: `Account found for "${user.name}". Please contact your administrator to reset your password.`,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error." });
  }
};

module.exports = { register, login, getMe, forgotPassword };
