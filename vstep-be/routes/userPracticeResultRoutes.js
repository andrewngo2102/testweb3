const express = require("express");
const router = express.Router();
const userPracticeResultController = require("../controllers/userPracticeResultController");

router.post(
  "/practice-result/auto-grade",
  userPracticeResultController.autoGradeListeningReading
);
router.post(
  "/practice-result/save-writing-speaking",
  userPracticeResultController.saveWritingSpeaking
);
router.post(
  "/practice-result/calculate-total",
  userPracticeResultController.calculateTotalScore
);
router.post(
  "/practice-result/calculate-skill-score",
  userPracticeResultController.calculateSkillScore
);

module.exports = router;
