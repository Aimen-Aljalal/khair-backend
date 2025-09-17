const express = require("express");
const { body } = require("express-validator");
const { adminLogin, getAdminProfile, adminLogout } = require("../controller/auth");
const { verifyToken, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// Validation rules
const loginValidation = [
  body("email")
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long")
];

// @route   POST /api/auth/login
// @desc    Admin login
// @access  Public
router.post("/login", loginValidation, adminLogin);

// @route   GET /api/auth/profile
// @desc    Get admin profile
// @access  Private (Admin only)
router.get("/profile", verifyToken, requireAdmin, getAdminProfile);

// @route   POST /api/auth/logout
// @desc    Admin logout
// @access  Private (Admin only)
router.post("/logout", verifyToken, requireAdmin, adminLogout);

// @route   GET /api/auth/verify
// @desc    Verify token
// @access  Private (Admin only)
router.get("/verify", verifyToken, requireAdmin, (req, res) => {
  res.json({
    success: true,
    message: "Token is valid",
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role
    }
  });
});

module.exports = router;
