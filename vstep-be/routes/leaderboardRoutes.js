const express = require("express");
const router = express.Router();
const leaderboardController = require("../controllers/leaderboardController");

router.get("/leaderboard/", leaderboardController.getAll);
router.post(
  "/leaderboard/calculate-score",
  leaderboardController.calculateLeaderboardScore
);
router.post("/leaderboard/reset", leaderboardController.resetLeaderboard);
router.post(
  "/leaderboard/update-ranking",
  leaderboardController.updateRankingAndHistory
);
router.get("/leaderboard/:userId", leaderboardController.getLeaderboardByUser);
module.exports = router;
