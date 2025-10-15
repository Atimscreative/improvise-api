const Invitation = require("../models/Invitation");
const Intern = require("../models/Intern");
const Organization = require("../models/Organization");
const TeamMember = require("../models/TeamMember");

// @desc    Get all invitations
// @route   GET /api/v1/invitations
// @access  Public (should be protected/authenticated in production)
exports.getAllInvitations = async (req, res) => {
  try {
    const invitations = await Invitation.find()
      .populate("organization", "organizationName email")
      .populate("intern", "firstname lastname username email");

    res.status(200).json({
      success: true,
      count: invitations.length,
      data: invitations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get invitations by organization
// @route   GET /api/v1/invitations/organization/:organizationId
// @access  Public (should be protected/authenticated in production)
exports.getInvitationsByOrganization = async (req, res) => {
  try {
    const invitations = await Invitation.find({
      organization: req.params.organizationId,
    })
      .populate("intern", "firstname lastname username email track stack")
      .sort("-createdAt");

    res.status(200).json({
      success: true,
      count: invitations.length,
      data: invitations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get invitations for an intern (by intern ID or email)
// @route   GET /api/v1/invitations/intern/:internIdOrEmail
// @access  Public (should be protected/authenticated in production)
exports.getInvitationsByIntern = async (req, res) => {
  try {
    const { internIdOrEmail } = req.params;
    let query = {};

    // Check if it's an email or ID
    if (internIdOrEmail.includes("@")) {
      query.internEmail = internIdOrEmail.toLowerCase();
    } else {
      query.intern = internIdOrEmail;
    }

    const invitations = await Invitation.find(query)
      .populate("organization", "organizationName email teamSize")
      .sort("-createdAt");

    res.status(200).json({
      success: true,
      count: invitations.length,
      data: invitations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get single invitation
// @route   GET /api/v1/invitations/:id
// @access  Public
exports.getInvitation = async (req, res) => {
  try {
    const invitation = await Invitation.findById(req.params.id)
      .populate("organization", "organizationName email teamSize country")
      .populate(
        "intern",
        "firstname lastname username email track stack country"
      );

    if (!invitation) {
      return res.status(404).json({
        success: false,
        error: "Invitation not found",
      });
    }

    res.status(200).json({
      success: true,
      data: invitation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Verify invitation token (check if valid for registration)
// @route   GET /api/v1/invitations/verify/:token
// @access  Public
exports.verifyInvitationToken = async (req, res) => {
  try {
    const invitation = await Invitation.findOne({
      invitationToken: req.params.token,
    }).populate("organization", "organizationName email teamSize");

    if (!invitation) {
      return res.status(404).json({
        success: false,
        error: "Invalid invitation token",
      });
    }

    if (invitation.isUsed && invitation.invitationType === "workspace") {
      return res.status(400).json({
        success: false,
        error: "This invitation has already been used",
      });
    }

    if (invitation.status === "cancelled") {
      return res.status(400).json({
        success: false,
        error: "This invitation has been cancelled",
      });
    }

    if (invitation.status === "expired" || new Date() > invitation.expiresAt) {
      invitation.status = "expired";
      await invitation.save();
      return res.status(400).json({
        success: false,
        error: "This invitation has expired",
      });
    }

    res.status(200).json({
      success: true,
      message: "Valid invitation",
      data: {
        invitationType: invitation.invitationType,
        internEmail: invitation.internEmail,
        organization: invitation.organization,
        projectName: invitation.projectName,
        projectDescription: invitation.projectDescription,
        role: invitation.role,
        message: invitation.message,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Create workspace invitation (Organization invites Intern to join team)
// @route   POST /api/v1/invitations/workspace
// @access  Public (should be protected/authenticated in production)
exports.createWorkspaceInvitation = async (req, res) => {
  try {
    const { organization, internEmail, role, message } = req.body;

    // Validate required fields
    if (!internEmail || !role) {
      return res.status(400).json({
        success: false,
        error: "Intern email and role are required",
      });
    }

    // Validate organization exists
    const org = await Organization.findById(organization);
    if (!org) {
      return res.status(404).json({
        success: false,
        error: "Organization not found",
      });
    }

    // Check if intern already has an account with this email
    const existingIntern = await Intern.findOne({ email: internEmail });
    if (existingIntern) {
      // Check if already a team member
      const isTeamMember = await TeamMember.findOne({
        organization,
        intern: existingIntern._id,
        status: "active",
      });

      if (isTeamMember) {
        return res.status(400).json({
          success: false,
          error:
            "This intern is already a member of your organization. You can invite them to projects directly.",
        });
      }
    }

    // Check if there's already a pending workspace invitation for this email
    const existingInvitation = await Invitation.findOne({
      organization,
      internEmail,
      invitationType: "workspace",
      status: "pending",
      isUsed: false,
    });

    if (existingInvitation) {
      return res.status(400).json({
        success: false,
        error: "Pending workspace invitation already exists for this email",
      });
    }

    const invitation = await Invitation.create({
      invitationType: "workspace",
      organization,
      internEmail,
      role,
      message,
      status: "pending",
      isUsed: false,
    });

    // Populate the response
    const populatedInvitation = await Invitation.findById(
      invitation._id
    ).populate("organization", "organizationName email teamSize");

    res.status(201).json({
      success: true,
      message: `Workspace invitation sent successfully to ${internEmail}. The invitation token should be sent via email.`,
      data: {
        ...populatedInvitation.toObject(),
        invitationLink: `${req.protocol}://${req.get("host")}/register?token=${
          invitation.invitationToken
        }`,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Create project invitation (Organization invites team member to project)
// @route   POST /api/v1/invitations/project
// @access  Public (should be protected/authenticated in production)
exports.createProjectInvitation = async (req, res) => {
  try {
    const {
      organization,
      internEmail,
      projectName,
      projectDescription,
      role,
      message,
    } = req.body;

    // Validate required fields
    if (!internEmail || !projectName) {
      return res.status(400).json({
        success: false,
        error: "Intern email and project name are required",
      });
    }

    // Validate organization exists
    const org = await Organization.findById(organization);
    if (!org) {
      return res.status(404).json({
        success: false,
        error: "Organization not found",
      });
    }

    // Check if intern exists
    const intern = await Intern.findOne({ email: internEmail });
    if (!intern) {
      return res.status(404).json({
        success: false,
        error:
          "Intern not found. Please send a workspace invitation first so they can create an account.",
      });
    }

    // Check if intern is a team member
    const teamMember = await TeamMember.findOne({
      organization,
      intern: intern._id,
      status: "active",
    });

    if (!teamMember) {
      return res.status(400).json({
        success: false,
        error:
          "This intern is not a member of your workspace. Please invite them to your workspace first.",
      });
    }

    // Check if there's already a pending project invitation
    const existingInvitation = await Invitation.findOne({
      organization,
      intern: intern._id,
      invitationType: "project",
      projectName,
      status: "pending",
    });

    if (existingInvitation) {
      return res.status(400).json({
        success: false,
        error:
          "Pending project invitation already exists for this intern on this project",
      });
    }

    const invitation = await Invitation.create({
      invitationType: "project",
      organization,
      internEmail,
      intern: intern._id,
      projectName,
      projectDescription,
      role: role || teamMember.role,
      message,
      status: "pending",
      isUsed: true, // Already has account, so marked as used
    });

    // Populate the response
    const populatedInvitation = await Invitation.findById(invitation._id)
      .populate("organization", "organizationName email teamSize")
      .populate("intern", "firstname lastname username email");

    res.status(201).json({
      success: true,
      message: `Project invitation sent successfully to ${internEmail} for project: ${projectName}`,
      data: populatedInvitation,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Create invitation (Legacy - creates workspace invitation by default)
// @route   POST /api/v1/invitations
// @access  Public (should be protected/authenticated in production)
exports.createInvitation = async (req, res) => {
  // Default to workspace invitation
  return exports.createWorkspaceInvitation(req, res);
};

// @desc    Accept invitation (After intern creates account or for project invites)
// @route   PUT /api/v1/invitations/:id/accept
// @access  Public (should be protected/authenticated in production)
exports.acceptInvitation = async (req, res) => {
  try {
    const invitation = await Invitation.findById(req.params.id);

    if (!invitation) {
      return res.status(404).json({
        success: false,
        error: "Invitation not found",
      });
    }

    if (invitation.status !== "pending") {
      return res.status(400).json({
        success: false,
        error: `Cannot accept invitation with status: ${invitation.status}`,
      });
    }

    if (
      invitation.invitationType === "workspace" &&
      (!invitation.isUsed || !invitation.intern)
    ) {
      return res.status(400).json({
        success: false,
        error:
          "Workspace invitation must be used to create an account before it can be accepted",
      });
    }

    invitation.status = "accepted";
    invitation.respondedAt = Date.now();
    await invitation.save();

    const populatedInvitation = await Invitation.findById(invitation._id)
      .populate("organization", "organizationName email")
      .populate("intern", "firstname lastname username email");

    res.status(200).json({
      success: true,
      message: "Invitation accepted successfully",
      data: populatedInvitation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Reject invitation
// @route   PUT /api/v1/invitations/:id/reject
// @access  Public (should be protected/authenticated in production)
exports.rejectInvitation = async (req, res) => {
  try {
    const invitation = await Invitation.findById(req.params.id);

    if (!invitation) {
      return res.status(404).json({
        success: false,
        error: "Invitation not found",
      });
    }

    if (invitation.status !== "pending") {
      return res.status(400).json({
        success: false,
        error: `Cannot reject invitation with status: ${invitation.status}`,
      });
    }

    invitation.status = "rejected";
    invitation.respondedAt = Date.now();
    await invitation.save();

    const populatedInvitation = await Invitation.findById(invitation._id)
      .populate("organization", "organizationName email")
      .populate("intern", "firstname lastname username email");

    res.status(200).json({
      success: true,
      message: "Invitation rejected",
      data: populatedInvitation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Cancel invitation (by organization)
// @route   PUT /api/v1/invitations/:id/cancel
// @access  Public (should be protected/authenticated in production)
exports.cancelInvitation = async (req, res) => {
  try {
    const invitation = await Invitation.findById(req.params.id);

    if (!invitation) {
      return res.status(404).json({
        success: false,
        error: "Invitation not found",
      });
    }

    if (invitation.status !== "pending") {
      return res.status(400).json({
        success: false,
        error: `Cannot cancel invitation with status: ${invitation.status}`,
      });
    }

    if (invitation.isUsed && invitation.invitationType === "workspace") {
      return res.status(400).json({
        success: false,
        error:
          "Cannot cancel workspace invitation that has been used to create an account",
      });
    }

    invitation.status = "cancelled";
    await invitation.save();

    res.status(200).json({
      success: true,
      message: "Invitation cancelled successfully",
      data: invitation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Delete invitation
// @route   DELETE /api/v1/invitations/:id
// @access  Public (should be protected/authenticated in production)
exports.deleteInvitation = async (req, res) => {
  try {
    const invitation = await Invitation.findByIdAndDelete(req.params.id);

    if (!invitation) {
      return res.status(404).json({
        success: false,
        error: "Invitation not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Invitation deleted successfully",
      data: {},
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
