const ElitePartner = require("../models/ElitePartner");
const Leaderboard = require("../models/Leaderboard");

// Get all Elite Partners
const getAllPartners = async (req, res) => {
  try {
    const partners = await ElitePartner.find();
    res.json(partners);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch partners" });
  }
};

// const revokeElitePartners = async (req, res) => {
//   try {
//     // Tìm những Elite Partner đang active nhưng rank > 10 và đã ra khỏi top 10 ít nhất 3 tuần liên tiếp
//     const partnersToRevoke = await ElitePartner.find({
//       status: "active",
//       weeks_out_of_top10: { $gte: 3 },
//     });

//     if (partnersToRevoke.length === 0) {
//       return res.json({ message: "No elite partners to revoke." });
//     }

//     // Cập nhật trạng thái revoke, lý do và ngày revoke cho từng partner
//     const bulkOps = partnersToRevoke.map((partner) => ({
//       updateOne: {
//         filter: { user_id: partner.user_id },
//         update: {
//           $set: {
//             status: "revoked",
//             revocation_reason: "Fell out of top 10 for 3 consecutive weeks.",
//             revocation_date: new Date(),
//           },
//         },
//         upsert: true,
//       },
//     }));

//     await ElitePartner.bulkWrite(bulkOps);

//     res.json({
//       message: `${bulkOps.length} elite partners revoked successfully.`,
//       revoked_users: partnersToRevoke.map((p) => p.user_id),
//     });
//   } catch (error) {
//     console.error("Error revoking elite partners:", error);
//     res.status(500).json({ error: "Internal server error" });
//   }
// };
const syncEligibleElitePartners = async (req, res) => {
  try {
    const leaderboardEntries = await Leaderboard.aggregate([
      {
        $lookup: {
          from: "collection_leaderboard",
          localField: "user_id",
          foreignField: "user_id",
          as: "collection_leaderboard",
        },
      },
      {
        $match: {
          $expr: {
            $anyElementTrue: {
              $map: {
                input: "$collection_leaderboard",
                as: "entry",
                in: {
                  $lt: ["$$entry.rank", 10],
                },
              },
            },
          },
        },
      },
      {
        $addFields: {
          entered_top10_date: {
            $cond: [
              {
                $eq: [
                  {
                    $type: "$top10_history.entered_top10_at",
                  },
                  "date",
                ],
              },
              "$top10_history.entered_top10_at",
              // nếu là Date rồi → giữ nguyên
              {
                $dateFromString: {
                  dateString: "$top10_history.entered_top10_at",
                  format: "%Y-%m-%dT%H:%M:%S.%LZ",
                },
              },
            ],
          },
          current_rank: "$leaderboard_data.rank",
        },
      },
      {
        $addFields: {
          time_in_top10_ms: {
            $cond: [
              "$entered_top10_at",
              {
                $subtract: ["$$NOW", "$entered_top10_at"],
              },
              0,
            ],
          },
          time_in_top10_days: {
            $cond: [
              "$entered_top10_at",
              {
                $divide: [
                  {
                    $subtract: ["$$NOW", "$entered_top10_at"],
                  },
                  86400000,
                ],
              },
              0,
            ],
          },
        },
      },
      {
        $addFields: {
          left_top10_since: {
            $cond: [
              {
                $gt: ["$current_rank", 10],
              },
              "$$NOW",
              null,
            ],
          },
        },
      },
      {
        $addFields: {
          weeks_in_of_top10: {
            $cond: [
              {
                $lt: ["$current_rank", 10],
              },
              {
                $floor: {
                  $divide: [
                    {
                      $subtract: ["$$NOW", "$left_top10_since"],
                    },
                    604800000,
                  ],
                },
              },
              0,
            ],
          },
        },
      },
      {
        $set: {
          status: "active",
          became_elite_date: "$$NOW",
        },
      },
      {
        $match: {
          $expr: {
            $and: [
              {
                $ne: ["$user_id", null],
              },
              {
                $ne: ["$current_streak", null],
              },
              {
                $ne: ["$last_rank", null],
              },
              {
                $ne: ["$last_reset_time", null],
              },
              {
                $ne: ["$leaderboard_score", null],
              },
              {
                $ne: ["$longest_streak", null],
              },
              {
                $ne: ["$rank", null],
              },
              {
                $ne: ["$score", null],
              },
              {
                $ne: ["$top10_history.entered_top10_at", null],
              },
            ],
          },
        },
      },
      {
        $addFields: {
          elite_benefits: {
            exclusive_content: true,
            priority_support: true,
            discounts: true,
          },
          is_elite_partner: true,
          eligible_for_elite: true,
          status: "active",
          revocation_reason: null,
          revocation_date: null,
          last_verification_date: "$$NOW",
        },
      },
      {
        $merge: {
          into: "collection_elite_partner",
          on: "user_id",
          whenMatched: "merge",
          whenNotMatched: "insert",
        },
      },
    ]);

    const updates = [];

    for (const entry of leaderboardEntries) {
      const { user_id, rank, top10_history } = entry;

      const eligible = rank <= 10 && top10_history.time_in_top10 >= 14;

      const existing = await ElitePartner.findOne({ user_id });

      // Nếu đã từng bị revoke mà giờ đủ điều kiện lại
      const wasRevoked = existing && existing.status === "revoked" && eligible;

      const eliteData = {
        user_id,
        is_elite_partner: eligible,
        eligible_for_elite: eligible,
        elite_benefits: {
          exclusive_content: true,
          priority_support: true,
          discounts: true,
        },
        top10_history: {
          entered_top10_at: top10_history.entered_top10_at || null,
          time_in_top10: top10_history.time_in_top10,
        },
        status: eligible ? "active" : "inactive",
        last_verification_date: new Date(),
      };

      // Nếu đang revoked mà được kích hoạt lại thì xóa lý do revoke
      if (wasRevoked) {
        eliteData.revocation_reason = null;
        eliteData.revocation_date = null;
      }

      updates.push(
        ElitePartner.updateOne(
          { user_id },
          { $set: eliteData },
          { upsert: true }
        )
      );
    }

    await Promise.all(updates);

    res.json({
      message: `Đã đồng bộ elite partners thành công.`,
      updated_count: updates.length,
    });
  } catch (err) {
    console.error("Error syncing elite partners:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};
const revokeElitePartners = async () => {
  const partnersToRevoke = await ElitePartner.aggregate([
    {
      $addFields: {
        weeks_out_of_top10: {
          $ifNull: ["$weeks_out_of_top10", 0],
        },
      },
    },
    {
      $match: {
        status: "active",
        rank: { $gt: 10 },
        weeks_out_of_top10: { $gte: 3 },
      },
    },
    {
      $set: {
        status: "revoked",
        revocation_reason: "Fell out of top 10 for 3 consecutive weeks.",
        revocation_date: "$$NOW",
      },
    },
    {
      $merge: {
        into: "elite_partners",
        on: "user_id",
        whenMatched: "replace",
        whenNotMatched: "insert",
      },
    },
  ]);

  if (partnersToRevoke.length === 0) {
    return { message: "No elite partners to revoke.", revoked_users: [] };
  }

  const bulkOps = partnersToRevoke.map((partner) => ({
    updateOne: {
      filter: { user_id: partner.user_id },
      update: {
        $set: {
          status: "revoked",
          revocation_reason: "Fell out of top 10 for 3 consecutive weeks.",
          revocation_date: new Date(),
        },
      },
      upsert: true,
    },
  }));

  await ElitePartner.bulkWrite(bulkOps);

  return {
    message: `${bulkOps.length} elite partners revoked successfully.`,
    revoked_users: partnersToRevoke.map((p) => p.user_id),
  };
};
// const syncEligibleElitePartners = async (req, res) => {
//   try {
//     const leaderboardEntries = await Leaderboard.find({
//       rank: { $lte: 10 },
//       "top10_history.time_in_top10": { $gte: 14 },
//     });

//     const updates = [];

//     for (const entry of leaderboardEntries) {
//       const { user_id, rank, top10_history } = entry;

//       const eligible = rank <= 10 && top10_history.time_in_top10 >= 14;

//       const eliteData = {
//         user_id: user_id,
//         is_elite_partner: eligible,
//         eligible_for_elite: eligible,
//         elite_benefits: {
//           exclusive_content: true,
//           priority_support: true,
//           discounts: true,
//         },
//         top10_history: {
//           entered_top10_at: top10_history.entered_top10_at || null,
//           time_in_top10: top10_history.time_in_top10,
//         },
//         status: eligible ? "active" : "inactive",
//         revocation_reason: null,
//         revocation_date: null,
//         last_verification_date: new Date(),
//       };

//       updates.push(
//         ElitePartner.updateOne(
//           { user_id: user_id },
//           { $set: eliteData },
//           { upsert: true }
//         )
//       );
//     }

//     await Promise.all(updates);
//     res.json({
//       message: "Elite partners synced successfully",
//       total: updates.length,
//     });
//   } catch (error) {
//     console.error("Error syncing elite partners:", error);
//     res.status(500).json({ error: "Internal Server Error" });
//   }
// };
// Get elite partner status by user_id
const getEliteStatusByUserId = async (req, res) => {
  try {
    const { user_id } = req.params;

    const partner = await ElitePartner.findOne({ user_id });

    if (!partner) {
      return res
        .status(404)
        .json({ message: "User not found or not eligible as Elite Partner" });
    }

    res.json({
      user_id: partner.user_id,
      is_elite_partner: partner.is_elite_partner,
      eligible_for_elite: partner.eligible_for_elite,
      status: partner.status,
      elite_benefits: partner.elite_benefits,
      revocation_reason: partner.revocation_reason,
      revocation_date: partner.revocation_date,
      last_verification_date: partner.last_verification_date,
    });
  } catch (error) {
    console.error("Error fetching elite partner status:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

module.exports = {
  getAllPartners,
  revokeElitePartners,
  syncEligibleElitePartners,
  getEliteStatusByUserId,
};
