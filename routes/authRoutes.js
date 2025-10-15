const express = require("express");
const router = express.Router();
const {
  getInterns,
  getIntern,
  createIntern,
  updateIntern,
  deleteIntern,
  verifyEmail,
  completeAccountSetup,
} = require("../controllers/internController");
const {
  getOrganizations,
  getOrganization,
  createOrganization,
  updateOrganization,
  deleteOrganization,
} = require("../controllers/organizationController");

// Auth routes for registration
router.post("/register/intern", createIntern);
router.post("/register/organization", createOrganization);

// Email verification for interns
router.put("/intern/:id/verify-email", verifyEmail);

// Account setup for interns (complete profile)
router.put("/intern/:id/complete-setup", completeAccountSetup);

module.exports = router;
