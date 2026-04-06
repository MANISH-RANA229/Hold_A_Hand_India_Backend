const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
    },
    role: {
      type: String,
      enum: ["mentor", "student"],
      required: [true, "Role is required"],
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: 60,
    },
    avatar: {
      type: String,
      default: "",
    },

    // ── Mentor-specific fields ──
    field: {
      type: String,
      enum: ["sports", "study", "business"],
    },
    experience: {
      type: String,
      default: "",
    },
    bio: {
      type: String,
      default: "",
    },
    studentsGuided: {
      type: Number,
      default: 0,
    },
    sessionsCompleted: {
      type: Number,
      default: 0,
    },

    // ── Student-specific fields ──
    age: {
      type: Number,
      min: 5,
      max: 25,
    },
    interests: {
      type: [String],
      default: [],
    },
    goals: {
      type: String,
      default: "",
    },
    background: {
      type: String,
      default: "",
    },
    assignedMentorId: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// ── Hash password before saving ──
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Compare password method ──
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// ── Transform the doc to match the frontend User shape ──
userSchema.methods.toFrontendUser = function () {
  const obj = this.toObject();
  const base = {
    id: obj._id.toString(),
    username: obj.username,
    password: "", // never send hashed password to frontend
    role: obj.role,
    name: obj.name,
    avatar: obj.avatar,
  };

  if (obj.role === "mentor") {
    return {
      ...base,
      field: obj.field,
      experience: obj.experience,
      bio: obj.bio,
      studentsGuided: obj.studentsGuided,
      sessionsCompleted: obj.sessionsCompleted,
    };
  }

  // student
  return {
    ...base,
    age: obj.age,
    interests: obj.interests,
    goals: obj.goals,
    background: obj.background,
    assignedMentorId: obj.assignedMentorId,
  };
};

module.exports = mongoose.model("User", userSchema);
