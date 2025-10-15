const mongoose = require("mongoose");
const crypto = require("crypto");

const invitationSchema = new mongoose.Schema(
  {
    invitationType: {
      type: String,
      enum: ["workspace", "project"],
      required: [true, "Please specify invitation type"],
      default: "workspace",
    },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Please provide an organization"],
    },
    internEmail: {
      type: String,
      required: [true, "Please provide an intern email"],
      lowercase: true,
      trim: true,
    },
    intern: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    // For workspace invitations
    role: {
      type: String,
      required: [true, "Please provide a role"],
      trim: true,
    },
    // For project invitations (optional for workspace invites)
    projectName: {
      type: String,
      trim: true,
    },
    projectDescription: {
      type: String,
      trim: true,
    },
    invitationToken: {
      type: String,
      unique: true,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "cancelled", "expired"],
      default: "pending",
    },
    isUsed: {
      type: Boolean,
      default: false,
    },
    message: {
      type: String,
      trim: true,
    },
    expiresAt: {
      type: Date,
      default: () => new Date(+new Date() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    },
    invitedAt: {
      type: Date,
      default: Date.now,
    },
    respondedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Generate invitation token before saving
invitationSchema.pre("save", function (next) {
  if (!this.invitationToken) {
    this.invitationToken = crypto.randomBytes(32).toString("hex");
  }
  next();
});

// Index for faster queries
invitationSchema.index({ organization: 1, internEmail: 1 });
invitationSchema.index({ invitationToken: 1 });
invitationSchema.index({ status: 1 });
invitationSchema.index({ internEmail: 1, isUsed: 1 });

module.exports = mongoose.model("Invitation", invitationSchema);
