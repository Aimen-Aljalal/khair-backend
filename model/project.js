const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Project name is required"],
    trim: true,
    minlength: [2, "Project name must be at least 2 characters"],
    maxlength: [100, "Project name cannot exceed 100 characters"]
  },
  description: {
    type: String,
    required: [true, "Project description is required"],
    trim: true,
    minlength: [10, "Project description must be at least 10 characters"],
    maxlength: [1000, "Project description cannot exceed 1000 characters"]
  },
  image: {
    type: String,
    default: null
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Admin",
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for better query performance
projectSchema.index({ createdBy: 1, createdAt: -1 });
projectSchema.index({ isActive: 1 });

module.exports = mongoose.model("Project", projectSchema);

