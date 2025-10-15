const mongoose = require("mongoose");

const options = { discriminatorKey: "userType", timestamps: true };

// Base User Schema with common fields
const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Please add an email"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Please add a password"],
      minlength: 6,
    },
    country: {
      type: String,
      required: [true, "Please add a country"],
      trim: true,
    },
  },
  options
);

module.exports = mongoose.model("User", userSchema);
