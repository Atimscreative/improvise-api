const express = require("express");
const router = express.Router();
const {
  getAllInvitations,
  getInvitation,
  createInvitation,
  createWorkspaceInvitation,
  createProjectInvitation,
  acceptInvitation,
  rejectInvitation,
  cancelInvitation,
  deleteInvitation,
  getInvitationsByOrganization,
  getInvitationsByIntern,
  verifyInvitationToken,
} = require("../controllers/invitationController");

// Main invitation routes
router.route("/").get(getAllInvitations).post(createInvitation);

// Specific invitation types
router.route("/workspace").post(createWorkspaceInvitation);
router.route("/project").post(createProjectInvitation);

// Verify invitation token (for registration)
router.route("/verify/:token").get(verifyInvitationToken);

router.route("/:id").get(getInvitation).delete(deleteInvitation);

// Get invitations by organization
router.route("/organization/:organizationId").get(getInvitationsByOrganization);

// Get invitations for an intern (by ID or email)
router.route("/intern/:internIdOrEmail").get(getInvitationsByIntern);

// Invitation actions
router.route("/:id/accept").put(acceptInvitation);
router.route("/:id/reject").put(rejectInvitation);
router.route("/:id/cancel").put(cancelInvitation);

module.exports = router;
