const express = require("express");
const router = express.Router();
const {
  getOrganizationTeam,
  getInternOrganizations,
  checkMembership,
  addTeamMember,
  updateTeamMember,
  removeTeamMember,
} = require("../controllers/teamMemberController");

// Get team members by organization
router.route("/organization/:organizationId").get(getOrganizationTeam);

// Get organizations intern is member of
router.route("/intern/:internId").get(getInternOrganizations);

// Check if intern is member of organization
router.route("/check/:organizationId/:internId").get(checkMembership);

// Main team member routes
router.route("/").post(addTeamMember);

router.route("/:id").put(updateTeamMember).delete(removeTeamMember);

module.exports = router;

