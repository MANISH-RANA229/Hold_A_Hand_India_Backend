const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../middleware/asyncHandler");

// ── Helper: generate JWT ──
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

/**
 * POST /api/auth/signup
 *
 * Body (mentor):
 *   { role, username, password, name, field, experience, bio, avatar,
 *     studentsGuided, sessionsCompleted }
 *
 * Body (student):
 *   { role, username, password, name, age, interests, goals, background,
 *     avatar, assignedMentorId }
 *
 * Response: { user: User, token: string }
 */
const signup = asyncHandler(async (req, res) => {
  const { username, password, role, name } = req.body;

  // Check if username already taken
  const existing = await User.findOne({ username });
  if (existing) {
    return res.status(409).json({
      success: false,
      message: "Username already exists",
    });
  }

  // Build user data from body
  const userData = {
    username,
    password,
    role,
    name,
    avatar: req.body.avatar || name.split(" ").map((w) => w[0]).join("").toUpperCase(),
  };

  if (role === "mentor") {
    userData.field = req.body.field;
    userData.experience = req.body.experience || "";
    userData.bio = req.body.bio || "";
    userData.studentsGuided = req.body.studentsGuided || 0;
    userData.sessionsCompleted = req.body.sessionsCompleted || 0;
  } else {
    // student
    userData.age = req.body.age;
    userData.interests = req.body.interests || [];
    userData.goals = req.body.goals || "";
    userData.background = req.body.background || "";
    userData.assignedMentorId = req.body.assignedMentorId || null;
  }

  const user = await User.create(userData);
  const token = generateToken(user._id);

  res.status(201).json({
    user: user.toFrontendUser(),
    token,
  });
});

/**
 * POST /api/auth/login
 *
 * Body: { username, password }
 * Response: { user: User, token: string }
 */
const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: "Username and password are required",
    });
  }

  const user = await User.findOne({ username });
  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid username or password",
    });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: "Invalid username or password",
    });
  }

  const token = generateToken(user._id);

  res.json({
    user: user.toFrontendUser(),
    token,
  });
});

/**
 * POST /api/auth/logout
 * (Stateless JWT – client just deletes the token.
 *  Endpoint exists so the frontend call doesn't 404.)
 */
const logout = asyncHandler(async (_req, res) => {
  res.json({ success: true, message: "Logged out" });
});

/**
 * GET /api/auth/me
 * Protected – returns the currently authenticated user.
 */
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  res.json({
    user: user.toFrontendUser(),
  });
});

module.exports = { signup, login, logout, getMe };
