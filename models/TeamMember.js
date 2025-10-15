const mongoose = require("mongoose");

const teamMemberSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Please provide an organization"],
    },
    intern: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Please provide an intern"],
    },
    role: {
      type: String,
      required: [true, "Please provide a role"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["active", "inactive", "removed"],
      default: "active",
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    permissions: {
      type: [String],
      default: ["view_projects"],
    },
  },
  {
    timestamps: true,
  }
);

// Ensure unique combination of organization and intern
teamMemberSchema.index({ organization: 1, intern: 1 }, { unique: true });

// Index for faster queries
teamMemberSchema.index({ organization: 1, status: 1 });
teamMemberSchema.index({ intern: 1, status: 1 });

module.exports = mongoose.model("TeamMember", teamMemberSchema);
