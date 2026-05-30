const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["student", "placement", "management"],
      required: true,
    },

    // ── Common ──────────────────────────────────────────
    name: { type: String, required: true, trim: true },
    password: { type: String, default: null }, // null until user registers
    isRegistered: { type: Boolean, default: false },

    // ── Student-specific ────────────────────────────────
    enrollmentNumber: { type: String, trim: true, sparse: true },
    institute: { type: String, trim: true },
    course: { type: String, trim: true },
    branch: { type: String, trim: true },
    status: { type: String, enum: ["Active", "Blocked"], default: "Active" },
    resumePath: { type: String, default: null },

    // ── Staff-specific (placement & management) ─────────
    email: { type: String, trim: true, lowercase: true, sparse: true },
    mobile: { type: String, trim: true },
    staffId: { type: String, trim: true },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Remove sensitive fields from JSON output
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model("User", userSchema);
