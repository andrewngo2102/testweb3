const mongoose = require("mongoose");

const LogSchema = new mongoose.Schema(
  {
    elite_rank: Number,
    learner_rank: Number,
  },
  { _id: false } // Không cần _id cho embedded document
);

const MatchingEliteLearnerSchema = new mongoose.Schema(
  {
    elite_id: { type: String, required: true },
    learner_id: { type: String, required: true },
    matched_at: { type: Date, required: true },
    end_at: { type: Date, required: true },
    status: {
      type: String,
      enum: ["active", "terminated"],
      required: true,
    },
    wants_matching: {
      type: Boolean,
      required: true,
      description: "Learner có muốn tìm kiếm sự hỗ trợ từ Elite hay không.",
    },
    signature: {
      type: String,
      required: true,
      description: "Chữ ký số của Learner nếu họ đồng ý matching.",
    },
    log: { type: LogSchema, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "MatchingEliteLearner",
  MatchingEliteLearnerSchema
);
