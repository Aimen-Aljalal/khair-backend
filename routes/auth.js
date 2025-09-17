const express = require("express");
const { body } = require("express-validator");
const { adminLogin, getAdminProfile, adminLogout } = require("../controller/auth");
const { verifyToken, requireAdmin } = require("../middleware/auth");

const router = express.Router();

const loginValidation = [
  body("email")
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long")
];

router.post("/login", loginValidation, adminLogin);

router.get("/profile", verifyToken, requireAdmin, getAdminProfile);

router.post("/logout", verifyToken, requireAdmin, adminLogout);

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

