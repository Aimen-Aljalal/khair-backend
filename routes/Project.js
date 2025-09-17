const express = require("express");
const { body } = require("express-validator");
const { 
  createProject, 
  getAllProjects, 
  getProjectById, 
  updateProject, 
  deleteProject,
  getProjectsByAdmin 
} = require("../controller/Projects");
const { verifyToken, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// Validation rules
const projectValidation = [
  body("name")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Project name must be between 2 and 100 characters")
    .matches(/^[a-zA-Z0-9\s\-_]+$/)
    .withMessage("Project name can only contain letters, numbers, spaces, hyphens, and underscores"),
  body("description")
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage("Project description must be between 10 and 1000 characters"),
  body("image")
    .optional()
    .isString()
    .withMessage("Image must be a valid string")
];

const updateProjectValidation = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Project name must be between 2 and 100 characters")
    .matches(/^[a-zA-Z0-9\s\-_]+$/)
    .withMessage("Project name can only contain letters, numbers, spaces, hyphens, and underscores"),
  body("description")
    .optional()
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage("Project description must be between 10 and 1000 characters"),
  body("image")
    .optional()
    .isString()
    .withMessage("Image must be a valid string")
];

// @route   POST /api/projects
// @desc    Create a new project
// @access  Private (Admin only)
router.post("/", verifyToken, requireAdmin, projectValidation, createProject);

// @route   GET /api/projects
// @desc    Get all projects
// @access  Private (Admin only)
router.get("/", verifyToken, requireAdmin, getAllProjects);

// @route   GET /api/projects/public
// @desc    Get all projects for public display
// @access  Public
router.get("/public", getAllProjects);

// @route   GET /api/projects/admin
// @desc    Get projects created by current admin
// @access  Private (Admin only)
router.get("/admin", verifyToken, requireAdmin, getProjectsByAdmin);

// @route   GET /api/projects/:id
// @desc    Get single project by ID
// @access  Private (Admin only)
router.get("/:id", verifyToken, requireAdmin, getProjectById);

// @route   PUT /api/projects/:id
// @desc    Update project by ID
// @access  Private (Admin only)
router.put("/:id", verifyToken, requireAdmin, updateProjectValidation, updateProject);

// @route   DELETE /api/projects/:id
// @desc    Delete project by ID
// @access  Private (Admin only)
router.delete("/:id", verifyToken, requireAdmin, deleteProject);

module.exports = router;

