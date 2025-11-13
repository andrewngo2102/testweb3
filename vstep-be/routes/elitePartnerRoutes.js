const express = require("express");
const router = express.Router();
const elitePartnerController = require("../controllers/elitePartnerController");

router.get("/elite-partner/", elitePartnerController.getAllPartners);
// router.post(
//   "/elite-partner/update-eligibility",
//   elitePartnerController.updateEligibility
// );
router.post(
  "/elite-partner/sync-from-leaderboard",
  elitePartnerController.syncEligibleElitePartners
);
router.get(
  "/elite-partner/:user_id",
  elitePartnerController.getEliteStatusByUserId
);
module.exports = router;
