const mongoose = require("mongoose");

// Chỉ định Reactions nhúng
const ReactionsSchema = new mongoose.Schema(
  {
    like: { type: Number, default: 0 },
    love: { type: Number, default: 0 },
    wow: { type: Number, default: 0 },
    angry: { type: Number, default: 0 },
    haha: { type: Number, default: 0 },
    sad: { type: Number, default: 0 },
  },
  { _id: false }
);

const UserWritingSchema = new mongoose.Schema(
  {
    user_id: { type: String, required: true },
    written_essay: { type: String, required: true },
    reactions: { type: ReactionsSchema, required: true },
    total_score: { type: Number, min: 0, max: 10, required: true },
    updated_at: { type: Date, default: Date.now },
  },
  { collection: "collection_user_writing" }
);

// Đăng ký hook sau khi bất kỳ document nào được lưu (create hoặc update)
UserWritingSchema.post("save", function (doc, next) {
  // Import động để tránh vòng lặp
  const refreshWritingScores = require("../cronjob/updateWritingScores");
  refreshWritingScores()
    .catch((err) => console.error("Error refreshing scores:", err))
    .finally(() => next());
});

module.exports = mongoose.model("UserWriting", UserWritingSchema);
