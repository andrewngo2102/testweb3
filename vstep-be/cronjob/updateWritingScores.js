// cronJobs/updateWritingScores.js
const connectDB = require("../config/db");
const mongoose = require("mongoose");
const UserWriting = require("../models/UserWriting");
const { calculateScoreForEssay } = require("../utils/calculateScore");

async function refreshWritingScores() {
  // Nếu chạy standalone cần connect
  if (require.main === module) {
    await connectDB();
  }

  // Lấy avg toàn bộ
  const avgResult = await UserWriting.aggregate([
    {
      $group: {
        _id: null,
        avg_like: { $avg: "$reactions.like" },
        avg_love: { $avg: "$reactions.love" },
        avg_wow: { $avg: "$reactions.wow" },
        avg_haha: { $avg: "$reactions.haha" },
        avg_angry: { $avg: "$reactions.angry" },
        avg_sad: { $avg: "$reactions.sad" },
      },
    },
  ]);
  const avgs = avgResult[0] || {};
  Object.keys(avgs).forEach((k) => {
    if (!avgs[k] || avgs[k] <= 0) avgs[k] = 1;
  });

  // Cập nhật từng document
  const all = await UserWriting.find();
  for (const w of all) {
    const newScore = await calculateScoreForEssay(w.reactions, avgs);
    if (w.total_score !== newScore) {
      w.total_score = newScore;
      w.updated_at = new Date();
      await w.save();
    }
  }
  // console.log(`[REFRESH] Done updating ${all.length} writings`);

  if (require.main === module) process.exit(0);
}

module.exports = refreshWritingScores;

// Nếu chạy trực tiếp: node updateWritingScores.js
if (require.main === module) {
  refreshWritingScores();
}
