/**
 * Seed Script - Run once to populate the database with pre-approved users
 * Usage: cd backend && node seed/seed.js
 */

require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const User = require("../models/User");

// ─── Seed data (mirrored from RegistrationDatabase.js) ───────────────────────

const approvedStudents = [
  { name: "Richa Biswas",    enrollmentNumber: "01BT233CS011" },
  { name: "Ajay Buwade",     enrollmentNumber: "01BT221CS001" },
  { name: "Shekhar",         enrollmentNumber: "01BT221CS002" },
  { name: "Md Ramiz Raja",   enrollmentNumber: "01BT221CS008" },
  { name: "Avinas Kumar",    enrollmentNumber: "01BT221CS006" },
  { name: "Adil",            enrollmentNumber: "01BP221PY019" },
  { name: "Vipin",           enrollmentNumber: "01BP221PY011" },
  { name: "Amir",            enrollmentNumber: "01BP221PY020" },
  { name: "Sohel",           enrollmentNumber: "01BT221ME002" },
  { name: "Ravi",            enrollmentNumber: "01BT221CE010" },
  { name: "Saurav",          enrollmentNumber: "01BT221EE001" },
  { name: "Manoj",           enrollmentNumber: "01BT221EE014" },
];

const approvedPlacement = [
  { name: "Jeetendra Yadav", email: "jeetendra@gmail.com" },
  { name: "Tarik",           email: "tarik@gmail.com" },
  { name: "Atik",            email: "atik@gmail.com" },
];

const approvedManagement = [
  { name: "Ashok Jhala", email: "jhala@gmail.com" },
];

// ─── Main seed function ───────────────────────────────────────────────────────
const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/college_placement";
    await mongoose.connect(mongoUri);
    console.log("✅ Connected to MongoDB");

    // ── Students ──────────────────────────────────────────────────────────────
    let studentsAdded = 0;
    for (const s of approvedStudents) {
      const exists = await User.findOne({ enrollmentNumber: s.enrollmentNumber });
      if (!exists) {
        await User.create({ role: "student", name: s.name, enrollmentNumber: s.enrollmentNumber, isRegistered: false });
        studentsAdded++;
      }
    }
    console.log(`📚 Students: ${studentsAdded} added (skipped existing)`);

    // ── Placement Staff ───────────────────────────────────────────────────────
    let placementAdded = 0;
    for (const p of approvedPlacement) {
      const exists = await User.findOne({ role: "placement", email: p.email.toLowerCase() });
      if (!exists) {
        await User.create({ role: "placement", name: p.name, email: p.email.toLowerCase(), isRegistered: false });
        placementAdded++;
      }
    }
    console.log(`👨‍💼 Placement Staff: ${placementAdded} added (skipped existing)`);

    // ── Management ────────────────────────────────────────────────────────────
    let managementAdded = 0;
    for (const m of approvedManagement) {
      const exists = await User.findOne({ role: "management", email: m.email.toLowerCase() });
      if (!exists) {
        await User.create({ role: "management", name: m.name, email: m.email.toLowerCase(), isRegistered: false });
        managementAdded++;
      }
    }
    console.log(`🏛️  Management: ${managementAdded} added (skipped existing)`);

    console.log("\n✅ Seeding complete! Users can now register using their credentials.");
    console.log("\n📋 Registered users are NOT created by seed — they sign up themselves.");
  } catch (err) {
    console.error("❌ Seeding failed:", err.message);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
};

seedDB();
