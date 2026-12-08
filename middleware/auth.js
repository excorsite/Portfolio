const jwt = require("jsonwebtoken");
const { getJwtSecret } = require("../config/env");
const User = require("../models/User");

async function requireAuth(req, res, next) {
  const header = req.get("Authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    const user = await User.findById(payload.sub).select("-password");
    if (!user) return res.status(401).json({ message: "User no longer exists" });
    req.user = user;
    next();
  } catch (error) {
    if (error.status === 503) return next(error);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

module.exports = requireAuth;

