const MatchingEliteLearner = require("../models/MatchingEliteLearner");
const ElitePartner = require("../models/ElitePartner");
const Leaderboard = require("../models/Leaderboard");

// Controller logic
exports.autoMatchLogic = async (req) => {
  const { wants_matching, signature } = req.body;
  const learner_id = req.params.user_id;

  // Kiểm tra đầu vào
  if (typeof wants_matching !== "boolean" || !signature || !learner_id) {
    throw new Error(
      "Missing or invalid fields: requires wants_matching (Boolean), signature (String), learner_id (in params)"
    );
  }

  // Kiểm tra learner trong Leaderboard và đã opt-in
  const learner = await Leaderboard.findOne({ user_id: learner_id });

  if (!learner || wants_matching !== true) {
    throw new Error("Learner not eligible or did not opt in for matching.");
  }

  // Kiểm tra learner đã được match chưa
  const alreadyMatched = await MatchingEliteLearner.findOne({
    learner_id,
    status: { $in: ["pending", "active"] },
  });

  if (alreadyMatched) {
    throw new Error("Learner is already in a match.");
  }

  // Tìm elite còn slot trống
  const now = new Date();
  const availableElites = await ElitePartner.find({
    is_elite_partner: true,
    status: "active",
  });

  for (const elite of availableElites) {
    const eliteLb = await Leaderboard.findOne({ user_id: elite.user_id });
    if (!eliteLb) continue;

    const currentMatchCount = await MatchingEliteLearner.countDocuments({
      elite_id: elite.user_id,
      status: { $in: ["pending", "active"] },
    });

    if (currentMatchCount >= 3) continue;

    const matchId = `MATCH_${elite.user_id}_${learner_id}_${now.getTime()}`;
    const matched_at = now;
    const end_at = new Date(now.getTime() + 7 * 24 * 3600 * 1000); // 7 ngày

    const newMatch = new MatchingEliteLearner({
      elite_id: elite.user_id,
      learner_id,
      matched_at,
      end_at,
      status: "active",
      wants_matching: true,
      signature,
      log: {
        elite_rank: eliteLb.rank,
        learner_rank: learner.rank ?? null,
      },
    });

    await newMatch.save();

    return {
      message: "Match created successfully",
      matchId,
      elite_id: elite.user_id,
    };
  }

  throw new Error("No available elite partner at this time.");
};

// HTTP Controller
exports.autoMatch = async (req, res) => {
  try {
    const result = await exports.autoMatchLogic(req);
    res.status(200).json(result);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};
exports.getMatchesByUser = async (req, res) => {
  try {
    const { user_id } = req.params;

    if (!user_id) {
      return res.status(400).json({ error: "Thiếu user_id" });
    }

    // Kết nối tới collection matching_elite_learner
    const matches = await MatchingEliteLearner.find({
      $or: [{ elite_id: user_id }, { learner_id: user_id }],
    })
      .sort({ matched_at: -1 })
      .lean();

    const mappedMatches = matches.map((m) => ({
      _id: m._id,
      elite_id: m.elite_id,
      learner_id: m.learner_id,
      matched_at: m.matched_at ?? m.log?.matched_at,
      end_at: m.end_at,
      status: m.status,
      wants_matching: m.wants_matching === "true" || m.wants_matching === true,
      signature: m.signature ?? m.log?.signature,
      log: m.log,
      createdAt: m.createdAt,
      updatedAt: m.updatedAt,
    }));

    if (!matches || matches.length === 0) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy lịch sử matching." });
    }

    return res.status(200).json({
      user_id,
      // total_matches: matches.length,
      matches: mappedMatches,
    });
  } catch (error) {
    console.error("Lỗi khi lấy lịch sử matching:", error);
    return res.status(500).json({ error: "Lỗi server khi lấy dữ liệu." });
  }
};
// exports.getMatchesByUser = async (req, res) => {
//   try {
//     const { user_id } = req.params;

//     if (!user_id) {
//       return res.status(400).json({ error: "Missing user_id" });
//     }

//     // Kiểm tra user có phải elite hay không
//     const isElite = await ElitePartner.findOne({
//       user_id,
//       is_elite_partner: true,
//     });

//     if (isElite) {
//       // Nếu là elite, trả về danh sách learners đã match
//       const matchedLearners = await MatchingEliteLearner.find({
//         elite_id: user_id,
//         status: { $in: ["pending", "active"] },
//       }).select("learner_id matched_at end_at status");

//       return res.json({
//         role: "elite",
//         matchedLearners,
//       });
//     } else {
//       // Nếu là learner, trả về elite đã match với họ
//       const matchedElite = await MatchingEliteLearner.findOne({
//         learner_id: user_id,
//         status: { $in: ["pending", "active"] },
//       }).select("elite_id matched_at end_at status");

//       return res.json({
//         role: "learner",
//         matchedElite: matchedElite || null,
//       });
//     }
//   } catch (error) {
//     // console.error("Error in getMatchesByUser:", error);
//     res.status(500).json({ error: error.message });
//   }
// };

// exports.autoMatch = async (req, res) => {
//   try {
//     // Lấy Elite partners active
//     const elites = await ElitePartner.find({
//       is_elite_partner: true,
//       status: "active",
//     });

//     const now = new Date();

//     for (const elite of elites) {
//       const eliteLb = await Leaderboard.findOne({ user_id: elite.user_id });
//       if (!eliteLb) continue;

//       // Tìm learners trong rank từ eliteLb.rank+1 đến 20
//       const eligibleLearners = await Leaderboard.find({
//         rank: { $gt: eliteLb.rank, $lte: 20 },
//       });
//       // Đếm số match hiện tại của elite
//       let currentMatchCount = await MatchingEliteLearner.countDocuments({
//         elite_id: elite.user_id,
//         status: "active",
//       });

//       if (currentMatchCount >= 3) continue;

//       for (const learner of eligibleLearners) {
//         // Kiểm tra learner đã được match chưa
//         const existingMatch = await MatchingEliteLearner.findOne({
//           learner_id: learner.user_id,
//           status: "active",
//         });
//         if (existingMatch) continue;

//         // Tạo match mới
//         const matchId = `MATCH_${elite._id}_${learner._id}_${now.getTime()}`;
//         const matched_at = now;
//         const end_at = new Date(now.getTime() + 7 * 24 * 3600 * 1000); // 1 tuần sau

//         const match = new MatchingEliteLearner({
//           _id: matchId,
//           elite_id: elite.user_id,
//           learner_id: learner.user_id,
//           matched_at,
//           end_at,
//           status: "active",
//           log: {
//             elite_rank: eliteLb.rank,
//             learner_rank: learner.rank,
//           },
//         });

//         await match.save();

//         // Giới hạn 3 match/elite
//         if (++currentMatchCount >= 3) break;
//       }
//     }

//     res.json({ message: "Auto matching process completed" });
//   } catch (e) {
//     res.status(500).json({ error: e.message });
//   }
// };
