const Leaderboard = require("../models/Leaderboard");
const mongoose = require("mongoose");
const PracticeResult = require("../models/UserPracticeResult");
const Writing = require("../models/UserWriting");

// GET: Lấy toàn bộ leaderboard
const getAll = async (req, res) => {
  try {
    const data = await Leaderboard.find().sort({ leaderboard_score: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST: Tính toán và cập nhật leaderboard score cho user
const calculateLeaderboardScore = async (req, res) => {
  try {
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
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// const calculateLeaderboardScore = async (req, res) => {
//   try {
//     const userId = req.headers["x-user-id"];
//     if (!userId)
//       return res.status(400).json({ message: "Missing X-User-ID in header" });

//     const practiceResults = await PracticeResult.find({ user_id: userId });
//     const totalPracticeScore = practiceResults.reduce(
//       (sum, doc) => sum + (doc.total_score || 0),
//       0
//     );

//     const writingResults = await Writing.find({ user_id: userId });
//     const totalWritingScore = writingResults.reduce(
//       (sum, doc) => sum + (doc.total_score || 0),
//       0
//     );

//     const leaderboard_score =
//       0.7 * totalPracticeScore + 0.3 * totalWritingScore;

//     const existingDoc = await Leaderboard.findOne({ user_id: userId });
//     if (!existingDoc) {
//       await Leaderboard.create({
//         _id: new mongoose.Types.ObjectId().toString(),
//         user_id: userId,
//         leaderboard_score,
//         rank: 1,
//         current_streak: 0,
//         longest_streak: 0,
//         last_rank: 1,
//         top10_history: {
//           entered_top10_at: null,
//           time_in_top10: 0,
//         },
//         last_reset_time: new Date(),
//       });
//     } else {
//       await Leaderboard.findOneAndUpdate(
//         { user_id: userId },
//         { $set: { leaderboard_score } }
//       );
//     }

//     res.json({
//       user_id: userId,
//       total_practice_score: totalPracticeScore,
//       total_writing_score: totalWritingScore,
//       leaderboard_score,
//     });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// };

// Reset leaderboard (dùng cho cron)
const resetLeaderboardAuto = async () => {
  const now = new Date();
  await Leaderboard.updateMany(
    {},
    {
      $set: {
        leaderboard_score: 0,
        rank: null,
        last_reset_time: now,
      },
    }
  );
};

// API reset leaderboard (dùng thủ công qua HTTP)
const resetLeaderboard = async (req, res) => {
  try {
    await resetLeaderboardAuto();
    res.json({ message: "Leaderboard reset thành công" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update rank, streak và top10 history
const updateRankingAndHistory = async (req, res) => {
  try {
    const all = await Leaderboard.find({
      leaderboard_score: { $ne: null },
    }).sort({ leaderboard_score: -1 });

    for (let i = 0; i < all.length; i++) {
      const user = all[i];
      const oldRank = user.rank;
      const newRank = i + 1;
      let current_streak = oldRank === newRank ? user.current_streak + 1 : 1;
      let longest_streak = Math.max(current_streak, user.longest_streak);

      let top10_history = { ...user.top10_history };

      if (newRank <= 10) {
        if (!top10_history.entered_top10_at) {
          top10_history.entered_top10_at = new Date();
          top10_history.time_in_top10 = 0;
        } else {
          const now = new Date();
          const entered = new Date(top10_history.entered_top10_at);
          const diff = Math.floor((now - entered) / (1000 * 60 * 60 * 24));
          top10_history.time_in_top10 = diff;
        }
      } else {
        top10_history.entered_top10_at = null;
        top10_history.time_in_top10 = 0;
      }

      await Leaderboard.findByIdAndUpdate(user._id, {
        rank: newRank,
        current_streak,
        longest_streak,
        last_rank: oldRank,
        top10_history,
      });
    }

    res.json({ message: "Cập nhật ranking và history thành công" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const initLeaderboardEntryForNewUser = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId)
      return res.status(400).json({ message: "Missing X-User-ID in header" });

    // Kiểm tra nếu user đã tồn tại
    const existing = await Leaderboard.findOne({ user_id: userId });
    if (existing) {
      return res.status(400).json({ message: "User đã có trong leaderboard" });
    }

    // Đếm số lượng user hiện tại để set rank cuối cùng
    const count = await Leaderboard.countDocuments();

    const newEntry = await Leaderboard.create({
      _id: new mongoose.Types.ObjectId().toString(),
      user_id: userId,
      leaderboard_score: 0,
      rank: count + 1,
      current_streak: 0,
      longest_streak: 0,
      last_rank: count + 1,
      top10_history: {
        entered_top10_at: null,
        time_in_top10: 0,
      },
      last_reset_time: new Date(),
    });

    res.json({ message: "Khởi tạo user mới thành công", data: newEntry });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
const getLeaderboardByUser = async (req, res) => {
  try {
    const userId = req.params.userId || req.headers["x-user-id"];
    if (!userId) {
      return res.status(400).json({ message: "Missing userId" });
    }

    const data = await Leaderboard.findOne({ user_id: userId });
    if (!data) {
      return res.status(404).json({ message: "User not found in leaderboard" });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Export tất cả các hàm
module.exports = {
  getAll,
  calculateLeaderboardScore,
  resetLeaderboard,
  resetLeaderboardAuto,
  updateRankingAndHistory,
  initLeaderboardEntryForNewUser,
  getLeaderboardByUser,
};
