const mongoose = require("mongoose");

const AnswerSchema = new mongoose.Schema({
  question_id: { type: String, required: true },
  user_answer: { type: String, required: true },
  is_correct: { type: Boolean, required: true },
  correct_answer: { type: String, required: true },
});

const UserTestSchema = new mongoose.Schema(
  {
    user_id: { type: String, required: true },
    test_id: { type: String, required: true },
    test_type: {
      type: String,
      enum: ["listening", "reading"],
      required: true,
    },
    submission_time: { type: Date, required: true },
    user_answers: {
      listening: { type: [AnswerSchema], default: [] },
      reading: { type: [AnswerSchema], default: [] },
    },
    token: { type: String, required: true },
    total_score: { type: Number, required: true, min: 0, max: 100 },
    avg_score: { type: Number, required: true, min: 0, max: 100 },
    new_level: {
      type: String,
      enum: ["B1", "B2", "C1", "C2"],
      required: true,
    },
    is_eligible_for_mentorship: {
      type: Boolean,
      required: true,
      default: false,
    },
    is_completed: { type: Boolean, required: true },
    post_test_actions: {
      type: [{ type: String, enum: ["practice", "upload_test"] }],
      required: true,
    },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model("UserTest", UserTestSchema);
