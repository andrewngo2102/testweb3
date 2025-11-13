const mongoose = require("mongoose");

const skillPartSchema = new mongoose.Schema(
  {
    part_1: { type: Number, min: 0, max: 25, required: true },
    part_2: { type: Number, min: 0, max: 25, required: true },
    part_3: { type: Number, min: 0, max: 25, required: true },
  },
  { _id: false }
);

const readingSkillPartSchema = new mongoose.Schema(
  {
    part_1: { type: Number, min: 0, max: 25, required: true },
    part_2: { type: Number, min: 0, max: 25, required: true },
    part_3: { type: Number, min: 0, max: 25, required: true },
    part_4: { type: Number, min: 0, max: 25, required: true },
  },
  { _id: false }
);

const writingSkillPartSchema = new mongoose.Schema(
  {
    part_1: { type: Number, min: 0, max: 25, required: true },
    part_2: { type: Number, min: 0, max: 25, required: true },
  },
  { _id: false }
);

const speakingSkillPartSchema = new mongoose.Schema(
  {
    part_1: { type: Number, min: 0, max: 25, required: true },
    part_2: { type: Number, min: 0, max: 25, required: true },
    part_3: { type: Number, min: 0, max: 25, required: true },
  },
  { _id: false }
);

const skillScoresSchema = new mongoose.Schema(
  {
    listening: { type: skillPartSchema, required: true },
    reading: { type: readingSkillPartSchema, required: true },
    writing: { type: writingSkillPartSchema, required: true },
    speaking: { type: speakingSkillPartSchema, required: true },
  },
  { _id: false }
);

const userPracticeResultSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true }, // ID mongo sẽ dưới dạng string
    user_id: { type: String, required: true },
    material_id: { type: String, required: true },
    submission_time: { type: Date, required: true },
    skill_scores: { type: skillScoresSchema, required: true },
    total_score: { type: Number, min: 0, max: 100, required: true },
  },
  {
    timestamps: true, // tự động thêm createdAt và updatedAt
    collection: "collection_user_practice_results",
  }
);

module.exports = mongoose.model("UserPracticeResult", userPracticeResultSchema);
