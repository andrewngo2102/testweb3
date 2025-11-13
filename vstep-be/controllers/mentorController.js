// controllers/mentorController.js
const Mentor = require("../models/Mentor");
const Leaderboard = require("../models/Leaderboard"); // Giả sử có model Leaderboard

// Cập nhật mentor dựa trên thời gian trụ hạng
exports.updateMentors = async (req, res) => {
  try {
    const mentors = await Mentor.aggregate([
      {
        $match: {
          user_id: { $exists: true },
          status: "active",
        },
      },
      {
        $lookup: {
          from: "leaderboards", // Giả sử collection Leaderboard có tên là 'leaderboards'
          localField: "user_id",
          foreignField: "user_id",
          as: "rank_history",
          pipeline: [
            {
              $sort: { last_updated: -1 },
            },
            {
              $limit: 10,
            },
          ],
        },
      },
      {
        $addFields: {
          current_rank: { $arrayElemAt: ["$rank_history.rank", 0] },
          start_rank: { $arrayElemAt: ["$rank_history.rank", -1] },
          days_in_rank: {
            $size: {
              $filter: {
                input: "$rank_history",
                as: "record",
                cond: {
                  $and: [
                    { $lte: ["$$record.rank", 5] },
                    {
                      $gte: [
                        "$$record.last_updated",
                        {
                          $dateSubtract: {
                            startDate: "$$NOW",
                            unit: "day",
                            amount: 14,
                          },
                        },
                      ],
                    },
                  ],
                },
              },
            },
          },
        },
      },
      {
        $addFields: {
          is_eligible_for_mentorship: {
            $and: [
              { $lte: ["$current_rank", 5] },
              { $gte: ["$days_in_rank", 2] },
            ],
          },
        },
      },
      {
        $set: {
          status: {
            $cond: {
              if: "$is_eligible_for_mentorship",
              then: "active",
              else: "inactive",
            },
          },
          student_limit: {
            $cond: {
              if: "$is_eligible_for_mentorship",
              then: 5,
              else: 0,
            },
          },
          subscription_level: {
            $cond: {
              if: "$is_eligible_for_mentorship",
              then: "free",
              else: "inactive",
            },
          },
        },
      },
      {
        $addFields: {
          tier: {
            $switch: {
              branches: [
                {
                  case: {
                    $and: [
                      { $gte: ["$days_in_rank", 14] },
                      { $lte: ["$current_rank", 3] },
                      { $gte: ["$current_rank", "$start_rank"] },
                    ],
                  },
                  then: "tier_6_weeks",
                },
                {
                  case: {
                    $and: [
                      { $gte: ["$days_in_rank", 28] },
                      { $lte: ["$current_rank", 5] },
                      { $gte: ["$current_rank", "$start_rank"] },
                    ],
                  },
                  then: "tier_4_weeks",
                },
                {
                  case: {
                    $and: [
                      { $gte: ["$days_in_rank", 14] },
                      { $lte: ["$current_rank", 10] },
                      { $gte: ["$current_rank", "$start_rank"] },
                    ],
                  },
                  then: "tier_2_weeks",
                },
              ],
              default: "unqualified",
            },
          },
        },
      },
      {
        $set: {
          student_limit: {
            $switch: {
              branches: [
                {
                  case: { $eq: ["$tier", "tier_6_weeks"] },
                  then: 8,
                },
                {
                  case: { $eq: ["$tier", "tier_4_weeks"] },
                  then: 5,
                },
                {
                  case: { $eq: ["$tier", "tier_2_weeks"] },
                  then: 3,
                },
              ],
              default: 0,
            },
          },
          subscription_level: {
            $switch: {
              branches: [
                {
                  case: { $eq: ["$tier", "tier_6_weeks"] },
                  then: "premium",
                },
                {
                  case: { $eq: ["$tier", "tier_4_weeks"] },
                  then: "medium",
                },
                {
                  case: { $eq: ["$tier", "tier_2_weeks"] },
                  then: "free",
                },
              ],
              default: "inactive",
            },
          },
        },
      },
      {
        $merge: {
          into: "mentors",
          on: "user_id",
          whenMatched: "merge",
          whenNotMatched: "insert",
        },
      },
    ]);

    res.status(200).json({ message: "Mentors updated successfully", mentors });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating mentors", error: error.message });
  }
};

// Get all mentors
exports.getAllMentors = async (req, res) => {
  try {
    const mentors = await Mentor.find();
    res.status(200).json({ mentors });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching mentors", error: error.message });
  }
};

// Get a single mentor by ID
exports.getMentorById = async (req, res) => {
  try {
    const { id } = req.params;
    const mentor = await Mentor.findById(id);
    if (!mentor) {
      return res.status(404).json({ message: "Mentor not found" });
    }
    res.status(200).json({ mentor });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching mentor", error: error.message });
  }
};

// Update a mentor by ID
exports.updateMentor = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const updatedMentor = await Mentor.findByIdAndUpdate(id, updateData, {
      new: true,
    });
    if (!updatedMentor) {
      return res.status(404).json({ message: "Mentor not found" });
    }
    res
      .status(200)
      .json({ message: "Mentor updated successfully", mentor: updatedMentor });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating mentor", error: error.message });
  }
};

// Delete a mentor by ID
exports.deleteMentor = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedMentor = await Mentor.findByIdAndDelete(id);
    if (!deletedMentor) {
      return res.status(404).json({ message: "Mentor not found" });
    }
    res.status(200).json({ message: "Mentor deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting mentor", error: error.message });
  }
};
