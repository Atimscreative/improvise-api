const TeamMember = require("../models/TeamMember");
const Intern = require("../models/Intern");
const Organization = require("../models/Organization");

// @desc    Get all team members for an organization
// @route   GET /api/v1/team-members/organization/:organizationId
// @access  Public (should be protected/authenticated in production)
exports.getOrganizationTeam = async (req, res) => {
  try {
    const teamMembers = await TeamMember.find({
      organization: req.params.organizationId,
      status: "active",
    })
      .populate("intern", "firstname lastname username email track stack")
      .sort("-joinedAt");

    res.status(200).json({
      success: true,
      count: teamMembers.length,
      data: teamMembers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get all organizations an intern is member of
// @route   GET /api/v1/team-members/intern/:internId
// @access  Public (should be protected/authenticated in production)
exports.getInternOrganizations = async (req, res) => {
  try {
    const memberships = await TeamMember.find({
      intern: req.params.internId,
      status: "active",
    })
      .populate("organization", "organizationName email teamSize")
      .sort("-joinedAt");

    res.status(200).json({
      success: true,
      count: memberships.length,
      data: memberships,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Check if intern is team member of organization
// @route   GET /api/v1/team-members/check/:organizationId/:internId
// @access  Public (should be protected/authenticated in production)
exports.checkMembership = async (req, res) => {
  try {
    const membership = await TeamMember.findOne({
      organization: req.params.organizationId,
      intern: req.params.internId,
      status: "active",
    });

    res.status(200).json({
      success: true,
      isMember: !!membership,
      data: membership || null,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Add intern to organization team (usually done during invitation acceptance)
// @route   POST /api/v1/team-members
// @access  Public (should be protected/authenticated in production)
exports.addTeamMember = async (req, res) => {
  try {
    const { organization, intern, role } = req.body;

    // Validate organization exists
    const org = await Organization.findById(organization);
    if (!org) {
      return res.status(404).json({
        success: false,
        error: "Organization not found",
      });
    }

    // Validate intern exists
    const internUser = await Intern.findById(intern);
    if (!internUser) {
      return res.status(404).json({
        success: false,
        error: "Intern not found",
      });
    }

    // Check if already a team member
    const existingMember = await TeamMember.findOne({
      organization,
      intern,
    });

    if (existingMember && existingMember.status === "active") {
      return res.status(400).json({
        success: false,
        error: "Intern is already a member of this organization",
      });
    }

    // If previously removed, reactivate
    if (existingMember && existingMember.status !== "active") {
      existingMember.status = "active";
      existingMember.role = role;
      existingMember.joinedAt = Date.now();
      await existingMember.save();

      return res.status(200).json({
        success: true,
        message: "Team member reactivated successfully",
        data: existingMember,
      });
    }

    // Create new team member
    const teamMember = await TeamMember.create({
      organization,
      intern,
      role,
      status: "active",
    });

    const populatedMember = await TeamMember.findById(teamMember._id)
      .populate("organization", "organizationName email")
      .populate("intern", "firstname lastname username email");

    res.status(201).json({
      success: true,
      message: "Team member added successfully",
      data: populatedMember,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Update team member role
// @route   PUT /api/v1/team-members/:id
// @access  Public (should be protected/authenticated in production)
exports.updateTeamMember = async (req, res) => {
  try {
    const { role, permissions } = req.body;

    const teamMember = await TeamMember.findById(req.params.id);

    if (!teamMember) {
      return res.status(404).json({
        success: false,
        error: "Team member not found",
      });
    }

    if (role) teamMember.role = role;
    if (permissions) teamMember.permissions = permissions;

    await teamMember.save();

    const populatedMember = await TeamMember.findById(teamMember._id)
      .populate("organization", "organizationName email")
      .populate("intern", "firstname lastname username email");

    res.status(200).json({
      success: true,
      message: "Team member updated successfully",
      data: populatedMember,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Remove team member from organization
// @route   DELETE /api/v1/team-members/:id
// @access  Public (should be protected/authenticated in production)
exports.removeTeamMember = async (req, res) => {
  try {
    const teamMember = await TeamMember.findById(req.params.id);

    if (!teamMember) {
      return res.status(404).json({
        success: false,
        error: "Team member not found",
      });
    }

    teamMember.status = "removed";
    await teamMember.save();

    res.status(200).json({
      success: true,
      message: "Team member removed from organization",
      data: {},
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
