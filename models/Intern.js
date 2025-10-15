const mongoose = require("mongoose");
const User = require("./User");

// Intern-specific schema
const internSchema = new mongoose.Schema({
  firstname: {
    type: String,
    required: [true, "Please add a first name"],
    trim: true,
  },
  lastname: {
    type: String,
    required: [true, "Please add a last name"],
    trim: true,
  },
  username: {
    type: String,
    required: [true, "Please add a username"],
    unique: true,
    trim: true,
  },
  isEmailVerified: {
    type: Boolean,
    default: false,
  },
  isProfileComplete: {
    type: Boolean,
    default: false,
  },
  track: {
    type: String,
    trim: true,
    enum: [
      "frontend",
      "backend",
      "fullstack",
      "mobile",
      "devops",
      "data-science",
      "ui-ux",
      "other",
      null,
    ],
    default: null,
  },
  stack: {
    type: String,
    trim: true,
    default: null,
  },
});

module.exports = User.discriminator("Intern", internSchema);
