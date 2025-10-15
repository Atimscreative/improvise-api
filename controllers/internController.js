const Intern = require("../models/Intern");
const Invitation = require("../models/Invitation");
const TeamMember = require("../models/TeamMember");

// @desc    Get all interns
// @route   GET /api/interns
// @access  Public
exports.getInterns = async (req, res) => {
  try {
    const interns = await Intern.find();
    res.status(200).json({
      success: true,
      count: interns.length,
      data: interns,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get single intern
// @route   GET /api/interns/:id
// @access  Public
exports.getIntern = async (req, res) => {
  try {
    const intern = await Intern.findById(req.params.id);

    if (!intern) {
      return res.status(404).json({
        success: false,
        error: "Intern not found",
      });
    }

    res.status(200).json({
      success: true,
      data: intern,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Create new intern (Sign Up with Invitation Token - without track/stack)
// @route   POST /api/v1/auth/register/intern
// @access  Public
exports.createIntern = async (req, res) => {
  try {
    const { repeatPassword, track, stack, invitationToken, ...internData } =
      req.body;

    // Validate invitation token is provided
    if (!invitationToken) {
      return res.status(400).json({
        success: false,
        error:
          "Invitation token is required. You can only register with a valid invitation from an organization.",
      });
    }

    // Validate and find invitation
    const invitation = await Invitation.findOne({
      invitationToken,
    }).populate("organization", "organizationName email");

    if (!invitation) {
      return res.status(404).json({
        success: false,
        error: "Invalid invitation token",
      });
    }

    // Check if invitation is already used
    if (invitation.isUsed) {
      return res.status(400).json({
        success: false,
        error: "This invitation has already been used",
      });
    }

    // Check if invitation is cancelled
    if (invitation.status === "cancelled") {
      return res.status(400).json({
        success: false,
        error: "This invitation has been cancelled by the organization",
      });
    }

    // Check if invitation is expired
    if (invitation.status === "expired" || new Date() > invitation.expiresAt) {
      invitation.status = "expired";
      await invitation.save();
      return res.status(400).json({
        success: false,
        error: "This invitation has expired",
      });
    }

    // Validate that the email matches the invitation
    if (
      internData.email.toLowerCase() !== invitation.internEmail.toLowerCase()
    ) {
      return res.status(400).json({
        success: false,
        error: `This invitation was sent to ${invitation.internEmail}. Please use the correct email address.`,
      });
    }

    // Validate password match
    if (repeatPassword && internData.password !== repeatPassword) {
      return res.status(400).json({
        success: false,
        error: "Passwords do not match",
      });
    }

    // Check if email is already registered
    const existingIntern = await Intern.findOne({ email: internData.email });
    if (existingIntern) {
      return res.status(400).json({
        success: false,
        error: "An account with this email already exists",
      });
    }

    // Create intern account
    const intern = await Intern.create({
      ...internData,
      isEmailVerified: false,
      isProfileComplete: false,
    });

    // Mark invitation as used and link to intern
    invitation.isUsed = true;
    invitation.intern = intern._id;
    await invitation.save();

    // If it's a workspace invitation, add intern to the organization team
    if (invitation.invitationType === "workspace") {
      await TeamMember.create({
        organization: invitation.organization._id,
        intern: intern._id,
        role: invitation.role,
        status: "active",
      });
    }

    res.status(201).json({
      success: true,
      message:
        "Intern registered successfully and added to workspace. Please verify your email to complete account setup.",
      data: {
        intern,
        invitation: {
          invitationType: invitation.invitationType,
          organization: invitation.organization,
          projectName: invitation.projectName,
          role: invitation.role,
        },
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Verify intern email
// @route   PUT /api/interns/:id/verify-email
// @access  Public (should be protected with verification token in production)
exports.verifyEmail = async (req, res) => {
  try {
    const intern = await Intern.findById(req.params.id);

    if (!intern) {
      return res.status(404).json({
        success: false,
        error: "Intern not found",
      });
    }

    if (intern.isEmailVerified) {
      return res.status(400).json({
        success: false,
        error: "Email already verified",
      });
    }

    intern.isEmailVerified = true;
    await intern.save();

    res.status(200).json({
      success: true,
      message:
        "Email verified successfully. Please complete your account setup.",
      data: intern,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Complete account setup (Add track and stack)
// @route   PUT /api/interns/:id/complete-setup
// @access  Public (should be protected/authenticated in production)
exports.completeAccountSetup = async (req, res) => {
  try {
    const { track, stack } = req.body;

    // Validate required fields
    if (!track || !stack) {
      return res.status(400).json({
        success: false,
        error: "Track and stack are required to complete account setup",
      });
    }

    const intern = await Intern.findById(req.params.id);

    if (!intern) {
      return res.status(404).json({
        success: false,
        error: "Intern not found",
      });
    }

    if (!intern.isEmailVerified) {
      return res.status(400).json({
        success: false,
        error: "Please verify your email before completing account setup",
      });
    }

    if (intern.isProfileComplete) {
      return res.status(400).json({
        success: false,
        error: "Account setup already completed",
      });
    }

    // Update track and stack
    intern.track = track;
    intern.stack = stack;
    intern.isProfileComplete = true;
    await intern.save();

    res.status(200).json({
      success: true,
      message: "Account setup completed successfully",
      data: intern,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Update intern
// @route   PUT /api/interns/:id
// @access  Public
exports.updateIntern = async (req, res) => {
  try {
    const intern = await Intern.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!intern) {
      return res.status(404).json({
        success: false,
        error: "Intern not found",
      });
    }

    res.status(200).json({
      success: true,
      data: intern,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Delete intern
// @route   DELETE /api/interns/:id
// @access  Public
exports.deleteIntern = async (req, res) => {
  try {
    const intern = await Intern.findByIdAndDelete(req.params.id);

    if (!intern) {
      return res.status(404).json({
        success: false,
        error: "Intern not found",
      });
    }

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
