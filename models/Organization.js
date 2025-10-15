const mongoose = require("mongoose");
const User = require("./User");

// Organization-specific schema
const organizationSchema = new mongoose.Schema({
  organizationName: {
    type: String,
    required: [true, "Please add an organization name"],
    trim: true,
  },
  teamSize: {
    type: Number,
    required: [true, "Please add team size"],
    min: [1, "Team size must be at least 1"],
  },
});

module.exports = User.discriminator("Organization", organizationSchema);

