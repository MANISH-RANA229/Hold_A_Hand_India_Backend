const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("./asyncHandler");

/**
 * Protect routes – verifies JWT from the Authorization header.
 * Attaches the full user document to req.user on success.
 */
const protect = asyncHandler(async (req, _res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    const err = new Error("Not authorized – no token");
    err.statusCode = 401;
    throw err;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");

    if (!req.user) {
      const err = new Error("User no longer exists");
      err.statusCode = 401;
      throw err;
    }

    next();
  } catch (error) {
    const err = new Error("Not authorized – invalid token");
    err.statusCode = 401;
    throw err;
  }
});

module.exports = { protect };
