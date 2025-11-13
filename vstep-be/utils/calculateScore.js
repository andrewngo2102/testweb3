// utils/calculateScore.js

const UserWriting = require("../models/UserWriting");

/**
 * Tính điểm raw cho reactions một bài viết
 * @param {object} reactions
 * @param {object} avgs - trung bình global
 * @returns {number}
 */
function calculateRawScore(reactions, avgs) {
  if (!reactions) return 0;
  const safe = (val, avg) => (avg > 0 ? val / avg : val);

  const pos =
    safe(reactions.like || 0, avgs.avg_like) +
    safe(reactions.love || 0, avgs.avg_love) +
    safe(reactions.wow || 0, avgs.avg_wow) +
    safe(reactions.haha || 0, avgs.avg_haha);

  const neg =
    safe(reactions.angry || 0, avgs.avg_angry) +
    safe(reactions.sad || 0, avgs.avg_sad);

  return pos - neg;
}

/**
 * Lấy trung bình reactions toàn bộ document
 */
async function getGlobalReactionsAverage() {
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
  return {
    avg_like: avgs.avg_like || 1,
    avg_love: avgs.avg_love || 1,
    avg_wow: avgs.avg_wow || 1,
    avg_haha: avgs.avg_haha || 1,
    avg_angry: avgs.avg_angry || 1,
    avg_sad: avgs.avg_sad || 1,
  };
}

/**
 * Tính điểm cho 1 bài viết duy nhất
 * @param {object} reactions
 * @param {object} avgs - trung bình toàn hệ thống
 * @returns {number} total_score chuẩn hóa từ 0-10
 */
async function calculateScoreForEssay(reactions, avgs) {
  const raw = calculateRawScore(reactions, avgs);

  // Tìm điểm cao nhất trong toàn bộ để chuẩn hóa
  const all = await UserWriting.find({}, { reactions: 1 }).lean();
  const rawScores = all.map((w) => calculateRawScore(w.reactions, avgs));
  const maxRaw = Math.max(...rawScores, 1); // tránh chia cho 0

  const normalized = Math.max(0, Math.min(10, (raw / maxRaw) * 10));
  return Math.round(normalized * 100) / 100;
}

module.exports = {
  calculateRawScore,
  getGlobalReactionsAverage,
  calculateScoreForEssay,
};
