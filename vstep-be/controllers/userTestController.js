const UserTest = require("../models/UserTest");
const Test = require("../models/Test");
const PracticeMaterial = require("../models/PracticeMaterial");
const moment = require("moment");
function getLevelFromScore(avg_score, currentLevel) {
  const levels = ["B1", "B2", "C1", "C2"];
  const currentIndex = levels.indexOf(currentLevel);
  let newIndex = currentIndex;

  if (avg_score < 5) {
    newIndex = Math.max(currentIndex - 1, 0);
  } else if (avg_score >= 5 && avg_score <= 7) {
    newIndex = currentIndex;
  } else if (avg_score > 7 && avg_score <= 8) {
    newIndex = Math.min(currentIndex + 1, levels.length - 1);
  } else {
    newIndex = Math.min(currentIndex + 2, levels.length - 1);
  }

  return levels[newIndex];
}

const UserTestController = {
  async evaluateTest(req, res) {
    try {
      const {
        user_id,
        test_id,
        user_answers,
        submission_time,
        token,
        post_test_actions,
      } = req.body;

      // Fetch test details
      const test = await Test.findOne({ test_id });
      if (!test) return res.status(404).json({ message: "Test not found" });

      const test_type = test.test_type;
      let testQuestions = [];

      // Prepare test questions based on type
      if (test_type === "listening") {
        testQuestions = test.questions;
      } else if (test_type === "reading") {
        testQuestions = test.passages.flatMap((p) => p.questions);
      } else {
        return res.status(400).json({ error: "Unknown test type" });
      }

      // Score answers
      const scoredAnswers = user_answers.map((ans) => {
        const questionId = ans.question_id.split("-")[0];
        const question = testQuestions.find(
          (q) => q.question_id.split("-")[0] === questionId
        );

        const correct_answer = question?.correct_answer || null;
        const is_correct =
          correct_answer &&
          ans.user_answer?.trim().toLowerCase() ===
            correct_answer.trim().toLowerCase();

        return {
          question_id: ans.question_id,
          user_answer: ans.user_answer,
          is_correct,
          score: is_correct ? 1 : 0,
        };
      });

      // Calculate total score
      const total_score = scoredAnswers.reduce((sum, a) => sum + a.score, 0);
      const totalQuestions = testQuestions.length;

      // Retrieve history and calculate average score
      const history = await UserTest.find({ user_id, test_type });
      const avg_score = (
        (history.reduce((sum, item) => sum + item.total_score, 0) +
          total_score) /
        (history.length + 1)
      ).toFixed(2);

      // Get new level based on average score
      const new_level = getLevelFromScore(avg_score, test.level);

      // Post-test actions logic
      let can_upload_test = false;
      let recommended_materials = [];
      let is_eligible_for_mentorship = false;

      // If user opts for uploading test
      if (post_test_actions === "upload_test") {
        if (avg_score >= 5) {
          const today = moment().startOf("day");
          const uploadCount = await PracticeMaterial.countDocuments({
            user_id,
            upload_date: { $gte: today.toDate() },
          });

          if (uploadCount < 3) {
            can_upload_test = true;
            await PracticeMaterial.create({
              user_id,
              test_id,
              level: new_level,
              upload_date: new Date(),
              visibility: "pending",
            });
          }
        }
      }

      // If user opts for practice
      if (post_test_actions === "practice") {
        recommended_materials = await PracticeMaterial.find({
          level: new_level,
        })
          .sort({ createdAt: -1 })
          .limit(5)
          .lean();
      }

      // Save test evaluation
      const userTest = new UserTest({
        user_id,
        test_id,
        test_type,
        user_answers: scoredAnswers,
        submission_time,
        token,
        total_score,
        avg_score,
        new_level,
        is_completed: true,
        is_eligible_for_mentorship,
        post_test_actions,
        can_upload_test,
      });

      await userTest.save();

      res.status(200).json({
        message: "Test evaluated successfully",
        total_score,
        avg_score,
        new_level,
        can_upload_test,
        recommended_materials,
      });
    } catch (err) {
      console.error("❌ evaluateTest error:", err);
      res.status(500).json({ error: "Server error", detail: err.message });
    }
  },
};

module.exports = UserTestController;
