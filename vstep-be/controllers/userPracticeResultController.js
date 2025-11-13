const UserPracticeResult = require("../models/UserPracticeResult");
const PracticeMaterial = require("../models/PracticeMaterial");
const mongoose = require("mongoose");

/** ------------------------
 *  Helper Functions
 *  ------------------------
 */

// Kiểm tra input bắt buộc
function validateRequiredFields(fields, res) {
  for (const [key, value] of Object.entries(fields)) {
    if (!value) {
      res.status(400).json({ message: `Missing required field: ${key}` });
      return false;
    }
  }
  return true;
}

// Chấm điểm cho từng skill (listening hoặc reading)
function calculateScores(userAnswers, materialQuestions) {
  let scores = [];
  materialQuestions.forEach((section) => {
    section.questions.forEach((question) => {
      const userAnswer = userAnswers.find(
        (ans) => ans.question_id === question.question_id
      );

      if (userAnswer) {
        const correctChar = question.correct_answer
          .trim()
          .charAt(0)
          .toUpperCase();
        const userChar = userAnswer.user_answer.trim().charAt(0).toUpperCase();
        scores.push({
          part: userAnswer.part,
          question_id: question.question_id,
          score: userChar === correctChar ? 1 : 0,
        });
      }
    });
  });
  return scores;
}

// Tổng hợp điểm theo part
function aggregatePartScores(scores, maxParts) {
  const result = {};
  for (let i = 1; i <= maxParts; i++) {
    const filtered = scores.filter((q) => q.part === i);
    result[`part_${i}`] = filtered.reduce((sum, q) => sum + q.score, 0);
  }
  return result;
}

/** ------------------------
 * 1. Auto grading Listening & Reading
 * ------------------------
 */

exports.autoGradeListeningReading = async (req, res) => {
  try {
    const { user_id, material_id, user_answers } = req.body;

    if (!validateRequiredFields({ user_id, material_id, user_answers }, res))
      return;

    const practiceMaterial = await PracticeMaterial.findOne({ material_id });
    if (!practiceMaterial) {
      return res.status(404).json({ message: "Practice material not found" });
    }

    // Chia flat array thành listening & reading
    const listeningAnswers = user_answers.filter((a) =>
      a.question_id.startsWith("L")
    );
    const readingAnswers = user_answers.filter((a) =>
      a.question_id.startsWith("R")
    );

    // Chấm điểm
    const listeningScores = calculateScores(
      listeningAnswers,
      practiceMaterial.listening
    );
    const readingScores = calculateScores(
      readingAnswers,
      practiceMaterial.reading
    );

    // Tổng hợp điểm
    const skill_scores = {
      listening: aggregatePartScores(listeningScores, 3),
      reading: aggregatePartScores(readingScores, 4),
      writing: { part_1: 0, part_2: 0 },
      speaking: { part_1: 0, part_2: 0, part_3: 0 },
    };

    const newResult = await UserPracticeResult.findOneAndUpdate(
      { user_id, material_id },
      { user_id, material_id, submission_time: new Date(), skill_scores },
      { upsert: true, new: true }
    );

    res.status(200).json({
      message: "Listening & Reading graded",
      data: newResult,
    });
  } catch (error) {
    console.error("Error in autoGradeListeningReading:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/** ------------------------
 * 2. Save Writing & Speaking (Pending Review)
 * ------------------------
 */
exports.saveWritingSpeaking = async (req, res) => {
  try {
    const { user_id, material_id, user_answers } = req.body;

    if (!validateRequiredFields({ user_id, material_id, user_answers }, res))
      return;

    const writingSubmissions = (user_answers.writing || []).map((part) => ({
      part_id: part.part,
      user_answer: part.user_answer,
      status: "pending_review",
    }));

    const speakingSubmissions = (user_answers.speaking || []).map((part) => ({
      part_id: part.part,
      user_audio: part.user_audio,
      status: "pending_review",
    }));

    await UserPracticeResult.findOneAndUpdate(
      { user_id, material_id },
      {
        $set: {
          writing_submissions: writingSubmissions,
          speaking_submissions: speakingSubmissions,
        },
      },
      { upsert: true, new: true }
    );

    res
      .status(200)
      .json({ message: "Writing & Speaking submissions saved for review" });
  } catch (error) {
    console.error("Error in saveWritingSpeaking:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/** ------------------------
 * 3. Calculate Total Score (fixed)
 * ------------------------
 */
exports.calculateTotalScore = async (req, res) => {
  try {
    const user_id = req.headers["x-user-id"] || req.body.user_id;
    const { material_id } = req.body;

    if (!validateRequiredFields({ user_id, material_id }, res)) return;

    const userResult = await UserPracticeResult.findOne({
      user_id,
      material_id,
    });
    if (!userResult) {
      return res.status(404).json({
        message: "User result not found",
        debug: { user_id, material_id },
      });
    }

    const { skill_scores } = userResult || {};
    if (!skill_scores) {
      return res.status(400).json({ message: "Skill scores missing" });
    }

    // ✅ Chỉ cộng các giá trị dạng số, bỏ qua object
    const totalScore = Object.values(skill_scores)
      .filter((v) => typeof v === "object" && v !== null)
      .flatMap((parts) => Object.values(parts))
      .filter((val) => typeof val === "number")
      .reduce((sum, val) => sum + val, 0);

    await UserPracticeResult.updateOne(
      { user_id, material_id },
      { $set: { total_score: totalScore } }
    );

    const updatedResult = await UserPracticeResult.findOne({
      user_id,
      material_id,
    });

    res.status(200).json({
      message: "Total score calculated",
      total_score: totalScore,
      data: updatedResult,
    });
  } catch (error) {
    console.error("Error in calculateTotalScore:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/** ------------------------
 * 4. Calculate Skill Score
 * ------------------------
 */
exports.calculateSkillScore = async (req, res) => {
  try {
    const { user_id, material_id, skill, user_answers } = req.body;

    if (
      !validateRequiredFields(
        { user_id, material_id, skill, user_answers },
        res
      )
    )
      return;

    if (!["listening", "reading"].includes(skill)) {
      return res
        .status(400)
        .json({ message: "Skill must be either 'listening' or 'reading'" });
    }

    const practiceMaterial = await PracticeMaterial.findOne({ material_id });
    if (!practiceMaterial) {
      return res.status(404).json({ message: "Practice material not found" });
    }

    const scores = calculateScores(user_answers, practiceMaterial[skill]);
    let partScores = aggregatePartScores(scores, skill === "listening" ? 3 : 4);

    // Scale điểm về 25
    practiceMaterial[skill].forEach((section, i) => {
      const maxRaw = section.questions.length;
      partScores[`part_${i + 1}`] =
        maxRaw > 0
          ? Math.round((partScores[`part_${i + 1}`] / maxRaw) * 25)
          : 0;
    });

    const skill_scores = {
      listening: { part_1: 0, part_2: 0, part_3: 0 },
      reading: { part_1: 0, part_2: 0, part_3: 0, part_4: 0 },
      writing: { part_1: 0, part_2: 0 },
      speaking: { part_1: 0, part_2: 0, part_3: 0 },
    };
    skill_scores[skill] = partScores;

    const total_score = Object.values(partScores).reduce(
      (sum, val) => sum + val,
      0
    );

    const newResult = await UserPracticeResult.findOneAndUpdate(
      { user_id, material_id },
      {
        user_id,
        material_id,
        submission_time: new Date(),
        skill_scores,
        total_score,
      },
      { upsert: true, new: true }
    );

    res.status(201).json({
      message: `Skill [${skill}] scored and saved successfully`,
      total_score,
      data: newResult,
    });
  } catch (error) {
    console.error("Error in calculateSkillScore:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
