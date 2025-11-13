const mongoose = require("mongoose");

async function syncUserDataToUserCollection() {
  try {
    const start = Date.now();
    console.log("🔄 [START] Bắt đầu quá trình đồng bộ dữ liệu...");

    // Đảm bảo index
    console.log("📌 Đảm bảo unique index trên collection_users.user_id...");
    await mongoose.connection.db
      .collection("collection_users")
      .createIndex({ user_id: 1 }, { unique: true });
    console.log("✅ Index đã sẵn sàng.");

    const pipeline = [
      {
        $lookup: {
          from: "collection_user_all",
          localField: "user_id",
          foreignField: "user_id",
          as: "user_data",
        },
      },
      {
        $lookup: {
          from: "cards",
          localField: "user_id",
          foreignField: "user_id",
          as: "card_data",
        },
      },
      {
        $lookup: {
          from: "collection_leaderboard",
          localField: "user_id",
          foreignField: "user_id",
          as: "leaderboard_data",
        },
      },
      {
        $match: {
          user_id: { $exists: true, $type: "string" },
        },
      },
      {
        $lookup: {
          from: "usertests",
          localField: "user_id",
          foreignField: "user_id",
          as: "user_test_data",
        },
      },
      {
        $unwind: {
          path: "$user_test_data",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "collection_user_practice_results",
          localField: "user_id",
          foreignField: "user_id",
          as: "practice_data",
        },
      },
      {
        $addFields: {
          user_id: { $arrayElemAt: ["$user_data.user_id", 0] },
          created_at: { $arrayElemAt: ["$user_data.created_at", 0] },
          mentor_id: { $arrayElemAt: ["$user_data.mentor_id", 0] },
          card_id: { $arrayElemAt: ["$card_data.card_id", 0] },
          total_score: { $sum: "$practice_data.total_score" },
          avg_score: { $avg: "$practice_data.total_score" },
          new_level: { $last: "$practice_data.new_level" },
          overall_score: { $sum: "$practice_data.overall_score" },
          skill_scores: {
            listening: { $sum: "$practice_data.skill_scores.listening" },
            speaking: { $sum: "$practice_data.skill_scores.speaking" },
            reading: { $sum: "$practice_data.skill_scores.reading" },
            writing: { $sum: "$practice_data.skill_scores.writing" },
          },
          daily_attempt_count: {
            $sum: {
              $map: {
                input: "$practice_data",
                as: "item",
                in: { $size: "$$item.answers" },
              },
            },
          },
          rank: { $arrayElemAt: ["$leaderboard_data.rank", 0] },
          category: { $arrayElemAt: ["$leaderboard_data.category", 0] },
          award_category: {
            $arrayElemAt: ["$leaderboard_data.award_category", 0],
          },
        },
      },
      {
        $merge: {
          into: "collection_users",
          on: "user_id",
          whenMatched: "merge",
          whenNotMatched: "insert",
        },
      },
    ];

    console.log("🚀 Đang thực thi aggregation pipeline...");
    const result = await mongoose.connection.db
      .collection("collection_user_all")
      .aggregate(pipeline)
      .toArray();

    console.log(`✅ Đã đồng bộ ${result.length} người dùng.`);
    const end = Date.now();
    const duration = ((end - start) / 1000).toFixed(2);
    console.log(`🎉 [DONE] Quá trình hoàn tất sau ${duration} giây.`);
  } catch (error) {
    console.error("❌ Lỗi trong quá trình đồng bộ dữ liệu:", error);
    throw error;
  }
}

module.exports = { syncUserDataToUserCollection };
