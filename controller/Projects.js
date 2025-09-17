const Project = require("../model/project");
const { validationResult } = require("express-validator");

const createProject = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array()
      });
    }

    const { name, description, image } = req.body;
    const createdBy = req.adminId;

    const existingProject = await Project.findOne({ 
      name: { $regex: new RegExp(`^${name}$`, 'i') },
      createdBy,
      isActive: true
    });

    if (existingProject) {
      return res.status(400).json({
        success: false,
        message: "A project with this name already exists"
      });
    }

    const project = new Project({
      name,
      description,
      image: image || null,
      createdBy
    });

    await project.save();

    await project.populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      project: {
        _id: project._id,
        name: project.name,
        description: project.description,
        image: project.image,
        createdBy: project.createdBy,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt
      }
    });

  } catch (error) {
    console.error("Create project error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find({ isActive: true })
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      projects: projects.map(project => ({
        _id: project._id,
        name: project.name,
        description: project.description,
        image: project.image,
        createdBy: project.createdBy,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt
      }))
    });

  } catch (error) {
    console.error("Get projects error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findOne({ 
      _id: id, 
      isActive: true 
    }).populate('createdBy', 'name email');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found"
      });
    }

    res.status(200).json({
      success: true,
      project: {
        _id: project._id,
        name: project.name,
        description: project.description,
        image: project.image,
        createdBy: project.createdBy,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt
      }
    });

  } catch (error) {
    console.error("Get project error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

const updateProject = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { name, description, image } = req.body;
    const createdBy = req.adminId;

    const project = await Project.findOne({ 
      _id: id, 
      createdBy,
      isActive: true 
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or you don't have permission to update it"
      });
    }

    if (name && name !== project.name) {
      const existingProject = await Project.findOne({ 
        name: { $regex: new RegExp(`^${name}$`, 'i') },
        createdBy,
        isActive: true,
        _id: { $ne: id }
      });

      if (existingProject) {
        return res.status(400).json({
          success: false,
          message: "A project with this name already exists"
        });
      }
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (description) updateData.description = description;
    if (image !== undefined) updateData.image = image;

    const updatedProject = await Project.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project: {
        _id: updatedProject._id,
        name: updatedProject.name,
        description: updatedProject.description,
        image: updatedProject.image,
        createdBy: updatedProject.createdBy,
        createdAt: updatedProject.createdAt,
        updatedAt: updatedProject.updatedAt
      }
    });

  } catch (error) {
    console.error("Update project error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;
    const createdBy = req.adminId;

    const project = await Project.findOne({ 
      _id: id, 
      createdBy,
      isActive: true 
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or you don't have permission to delete it"
      });
    }

    await Project.findByIdAndUpdate(id, { isActive: false });

    res.status(200).json({
      success: true,
      message: "Project deleted successfully"
    });

  } catch (error) {
    console.error("Delete project error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

const getProjectsByAdmin = async (req, res) => {
  try {
    const createdBy = req.adminId;

    const projects = await Project.find({ 
      createdBy, 
      isActive: true 
    })
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      projects: projects.map(project => ({
        _id: project._id,
        name: project.name,
        description: project.description,
        image: project.image,
        createdBy: project.createdBy,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt
      }))
    });

  } catch (error) {
    console.error("Get admin projects error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

module.exports = {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getProjectsByAdmin
};
