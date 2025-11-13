const MatchingEliteLearner = require("../models/MatchingEliteLearner");
const mongoose = require("mongoose");

// Giả sử bạn đã có model cho collection_elite_partner, collection_leaderboard, collection_cards, matching_logs
const ElitePartner = mongoose.connection.collection("collection_elite_partner");
const Leaderboard = mongoose.connection.collection("collection_leaderboard");
const Card = mongoose.connection.collection("collection_cards");
const MatchingLogs = mongoose.connection.collection("matching_logs");

// POST /match
// Body: { user_id: String, wants_matching: Boolean }
async function matchEliteLearner(req, res) {
  const { user_id, wants_matching } = req.body;
  if (!user_id || typeof wants_matching !== "boolean") {
    return res
      .status(400)
      .json({ error: "user_id và wants_matching là bắt buộc" });
  }

  try {
    // Pipeline 1: Xác định learner có muốn matching và xem có phải elite partner hay không
    const pipeline1 = [
      {
        $match: {
          user_id,
          wants_matching: true,
        },
      },

      {
        $lookup: {
          from: "collection_elite_partner",
          localField: "user_id",
          foreignField: "user_id",
          as: "elite_partner_data",
        },
      },
      {
        $addFields: {
          is_elite_partner: {
            $gt: [{ $size: "$elite_partner_data" }, 0],
          },
        },
      },
      {
        $project: {
          user_id: 1,
          wants_matching: 1,
          elite_id: {
            $cond: {
              if: "$is_elite_partner",
              then: "$user_id",
              else: null,
            },
          },
          learner_id: {
            $cond: {
              if: "$is_elite_partner",
              then: null,
              else: "$user_id",
            },
          },
        },
      },
      {
        $addFields: {
          _id: "$user_id",
        },
      },
      {
        $merge: {
          into: "matching_elite_learner",
          on: "_id",
          whenMatched: "merge",
          whenNotMatched: "insert",
        },
      },
    ];

    // Thực hiện pipeline 1 trên collection collection_leaderboard
    // Giả sử collection_leaderboard có user_id và wants_matching
    await Leaderboard.aggregate(pipeline1).toArray();

    // Pipeline 2: Lấy chữ ký Learner từ collection_cards
    const pipeline2 = [
      {
        $match: {
          status: "pending",
          wants_matching: true,
        },
      },
      {
        $lookup: {
          from: "collection_cards",
          localField: "learner_id",
          foreignField: "user_id",
          as: "card_data",
        },
      },
      { $unwind: "$card_data" },
      {
        $addFields: {
          signature: "$card_data.signature",
          is_signature_valid: true,
        },
      },
      {
        $merge: {
          into: "matching_logs",
          on: "_id",
          whenMatched: "merge",
          whenNotMatched: "insert",
        },
      },
    ];
    await mongoose.connection
      .collection("matching_elite_learner")
      .aggregate(pipeline2)
      .toArray();

    // Pipeline 3: Tự động match Elite với Learner dựa trên rank và status
    const pipeline3 = [
      {
        $match: {
          is_elite_partner: true,
          status: "active",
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
      { $unwind: "$leaderboard_data" },
      {
        $addFields: {
          elite_rank: "$leaderboard_data.rank",
        },
      },
      {
        $lookup: {
          from: "collection_leaderboard",
          let: { current_user_id: "$user_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $ne: ["$user_id", "$$current_user_id"] },
                    { $or: [{ $gt: ["$rank", 20] }, { $eq: ["$rank", null] }] },
                    { $eq: ["$wants_matching", true] },
                  ],
                },
              },
            },
          ],
          as: "eligible_learners",
        },
      },
      { $unwind: "$eligible_learners" },
      {
        $lookup: {
          from: "matching_logs",
          localField: "user_id",
          foreignField: "elite_id",
          as: "existing_matches",
        },
      },
      {
        $addFields: {
          current_match_count: { $size: "$existing_matches" },
        },
      },
      {
        $match: {
          current_match_count: { $lt: 3 },
        },
      },
      {
        $lookup: {
          from: "matching_logs",
          localField: "eligible_learners.user_id",
          foreignField: "learner_id",
          as: "learner_existing_matches",
        },
      },
      {
        $addFields: {
          learner_existing_match_count: { $size: "$learner_existing_matches" },
        },
      },
      {
        $match: {
          learner_existing_match_count: 0,
        },
      },
      {
        $addFields: {
          learner_id: "$eligible_learners.user_id",
          learner_rank: "$eligible_learners.rank",
          matched_at: new Date(),
          end_at: {
            $dateAdd: {
              startDate: new Date(),
              unit: "week",
              amount: 1,
            },
          },
          status: "pending",
          wants_matching: true,
        },
      },
      {
        $project: {
          _id: {
            $concat: [
              "$user_id",
              "_",
              "$eligible_learners.user_id",
              "_",
              { $toString: new Date() },
            ],
          },
          elite_id: "$user_id",
          learner_id: 1,
          matched_at: 1,
          end_at: 1,
          status: 1,
          log: {
            elite_rank: "$elite_rank",
            learner_rank: "$learner_rank",
          },
          wants_matching: 1,
          signature: "$eligible_learners.user_id",
        },
      },
      {
        $merge: {
          into: "matching_logs",
          on: "_id",
          whenMatched: "merge",
          whenNotMatched: "insert",
        },
      },
    ];

    await MatchingEliteLearner.collection.aggregate(pipeline3).toArray();
    const result1 = await Leaderboard.aggregate(pipeline1).toArray();
    console.log("Pipeline1 result count:", result1.length);

    const result2 = await mongoose.connection
      .collection("matching_elite_learner")
      .aggregate(pipeline2)
      .toArray();
    console.log("Pipeline2 result count:", result2.length);

    const result3 = await MatchingEliteLearner.collection
      .aggregate(pipeline3)
      .toArray();
    console.log("Pipeline3 result count:", result3.length);
    const leaderboardCount = await Leaderboard.countDocuments();
    const eliteCount = await mongoose.connection
      .collection("collection_elite_partner")
      .countDocuments();
    const cardCount = await Card.countDocuments();
    const matchingLogsCount = await MatchingLogs.countDocuments();

    console.log("leaderboardCount:", leaderboardCount);
    console.log("eliteCount:", eliteCount);
    console.log("cardCount:", cardCount);
    console.log("matchingLogsCount:", matchingLogsCount);

    return res.json({ message: "Matching process completed" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// GET /matches/:userId
// Lấy các bản ghi matching liên quan đến userId (cả elite hoặc learner)
async function getMatchesByUser(req, res) {
  const { userId } = req.params;
  if (!userId) return res.status(400).json({ error: "userId là bắt buộc" });

  try {
    // Tìm trong matching_logs các record elite_id hoặc learner_id trùng userId
    const matches = await MatchingLogs.find({
      $or: [{ elite_id: userId }, { learner_id: userId }],
    }).toArray();

    return res.json(matches);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
async function loadResults() {
  const results = await Leaderboard.aggregate([
    {
      $match: {
        user_id,
        wants_matching: true,
      },
    },
    {
      $lookup: {
        from: "collection_elite_partner",
        localField: "user_id",
        foreignField: "user_id",
        as: "elite_partner_data",
      },
    },
    {
      $addFields: {
        is_elite_partner: { $gt: [{ $size: "$elite_partner_data" }, 0] },
      },
    },
    {
      $project: {
        user_id: 1,
        wants_matching: 1,
        elite_id: {
          $cond: { if: "$is_elite_partner", then: "$user_id", else: null },
        },
        learner_id: {
          $cond: { if: "$is_elite_partner", then: null, else: "$user_id" },
        },
      },
    },
  ]).toArray();
  console.log(results);
  return results;
}

module.exports = {
  matchEliteLearner,
  getMatchesByUser,
  loadResults,
};
