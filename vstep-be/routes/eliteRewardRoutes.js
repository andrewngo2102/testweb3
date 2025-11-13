const express = require("express");
const router = express.Router();
const eliteRewardController = require("../controllers/eliteRewardController");

router.get("/elite-rewards/", eliteRewardController.getAllRewards);
router.post(
  "/elite-rewards/calculate",
  eliteRewardController.calculateAndCreateRewards
);
router.post(
  "/elite-rewards/process",
  eliteRewardController.processRewardsToCards
);

module.exports = router;
