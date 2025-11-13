const cron = require("node-cron");
const mongoose = require("mongoose");
const Leaderboard = require("../models/Leaderboard");

const recalculateLeaderboard = async () => {
  try {
    const now = new Date();
    const pipeline = [
      {
        $lookup: {
          from: "collection_user_practice_results",
          localField: "user_id",
          foreignField: "user_id",
          as: "practice_results",
        },
      },
      {
        $lookup: {
          from: "collection_user_writing",
          localField: "user_id",
          foreignField: "user_id",
          as: "writing_results",
        },
      },
      {
        $addFields: {
          total_practice_score: {
            $sum: "$practice_results.total_score",
          },
          total_writing_score: {
            $max: "$writing_results.total_score",
          },
        },
      },
      {
        $addFields: {
          leaderboard_score: {
            $add: [
              {
                $multiply: [0.7, "$total_practice_score"],
              },
              {
                $multiply: [0.3, "$total_writing_score"],
              },
            ],
          },
        },
      },
      {
        $sort: {
          leaderboard_score: -1,
        },
      },
      {
        $group: {
          _id: "$leaderboard_score",
          users: {
            $push: {
              user_id: "$user_id",
              score: "$leaderboard_score",
            },
          },
        },
      },
      {
        $sort: {
          _id: -1,
        },
      },
      {
        $group: {
          _id: null,
          all_users: {
            $push: {
              score_group: "$_id",
              users: "$users",
            },
          },
        },
      },
      {
        $unwind: {
          path: "$all_users",
          includeArrayIndex: "rank_index",
        },
      },
      // Lưu độ dài mảng trước khi unwind
      {
        $addFields: {
          user_ids: {
            $map: {
              input: "$all_users.users",
              as: "u",
              in: "$$u.user_id",
            },
          },
          user_count: {
            $size: "$all_users.users",
          },
        },
      },
      {
        $unwind: "$all_users.users",
      },
      {
        $addFields: {
          current_user_id: "$all_users.users.user_id",
        },
      },
      {
        $addFields: {
          rank: {
            $add: [
              {
                $multiply: ["$rank_index", "$user_count"],
              },
              {
                $indexOfArray: ["$user_ids", "$current_user_id"],
              },
            ],
          },
        },
      },
      {
        $replaceRoot: {
          newRoot: {
            $mergeObjects: [
              "$all_users.users",
              {
                rank: {
                  $add: ["$rank", 1],
                },
              },
            ],
          },
        },
      },
    ];

    const result = await Leaderboard.aggregate(pipeline);

    const bulkOps = result.map((user) => ({
      updateOne: {
        filter: { user_id: user.user_id },
        update: {
          $set: {
            leaderboard_score: user.score,
            rank: user.rank,
            last_reset_time: now,
            updated_at: now,
          },
          $setOnInsert: {
            longest_streak: 0,
            current_streak: 0,
            entered_top10_at: null,
            top10_history: {
              entered_top10_at: null,
              time_in_top10: 0,
            },
          },
        },
        upsert: true,
      },
    }));

    await Leaderboard.bulkWrite(bulkOps);
    console.log("Leaderboard recalculated successfully at", now);
  } catch (err) {
    console.error("Error recalculating leaderboard:", err);
  }
};

// Chạy vào 00:00 Chủ Nhật mỗi tuần (7 ngày)
cron.schedule("0 0 * * 0", () => {
  console.log("Running weekly leaderboard reset...");
  recalculateLeaderboard();
});
