const express = require("express");
const router = express.Router();
const { signup, login, logout, getMe } = require("../controllers/auth.controller");
const { protect } = require("../middleware/auth");

// Public routes
router.post("/signup", signup);
router.post("/login", login);

// Protected routes
router.post("/logout", protect, logout);
router.get("/me", protect, getMe);

module.exports = router;
