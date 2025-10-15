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

router.route("/").get(getInterns).post(createIntern);

router.route("/:id").get(getIntern).put(updateIntern).delete(deleteIntern);

// Email verification route
router.route("/:id/verify-email").put(verifyEmail);

// Account setup route (complete profile with track and stack)
router.route("/:id/complete-setup").put(completeAccountSetup);

module.exports = router;
