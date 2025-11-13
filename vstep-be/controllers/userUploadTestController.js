const mongoose = require("mongoose");
const { ObjectId } = mongoose.Types;
const { updateUserActivities } = require("./userController");
// Schema Models
const PracticeMaterial = require("../models/PracticeMaterial");
const UserTest = require("../models/UserTest");
const Card = require("../models/Card");

// Controller Function to process the pipeline
const processPracticeMaterial = async (req, res) => {
  try {
    // Pipeline aggregation
    const pipeline = [
      {
        $match: {
          visibility: "pending",
          user_id: { $exists: true },
          can_post_materials: true,
        },
      },
      {
        $lookup: {
          from: "collection_practice_materials",
          localField: "material_id",
          foreignField: "material_id",
          as: "existing_materials",
        },
      },
      {
        $lookup: {
          from: "collection_user_tests",
          localField: "user_id",
          foreignField: "user_id",
          as: "user_test_data",
        },
      },
      {
        $match: {
          "user_test_data.can_post_materials": true,
        },
      },
      {
        $addFields: {
          is_duplicate: {
            $cond: {
              if: { $gt: [{ $size: "$existing_materials" }, 0] },
              then: true,
              else: false,
            },
          },
        },
      },
      {
        $lookup: {
          from: "collection_cards",
          localField: "signature",
          foreignField: "signature",
          as: "verified_signature",
        },
      },
      {
        $addFields: {
          is_signature_valid: {
            $cond: {
              if: { $gt: [{ $size: "$verified_signature" }, 0] },
              then: true,
              else: false,
            },
          },
        },
      },
      {
        $addFields: {
          is_vstep_compliant: {
            $and: [
              { $eq: [{ $size: "$listening" }, 3] },
              { $eq: [{ $size: "$reading" }, 4] },
              { $eq: [{ $size: "$writing" }, 2] },
              { $eq: [{ $size: "$speaking" }, 3] },
            ],
          },
        },
      },
      {
        $addFields: {
          material_id: {
            $cond: {
              if: { $eq: ["$material_id", null] },
              then: { $toString: { $uuid: "" } },
              else: "$material_id",
            },
          },
        },
      },
      {
        $addFields: {
          "listening.questions": {
            $map: {
              input: "$listening.questions",
              as: "question",
              in: {
                question_id: "$$question.question_id",
                audio_file: {
                  $cond: {
                    if: { $ne: ["$$question.audio_file", null] },
                    then: "$$question.audio_file",
                    else: "https://default-audio-storage.com/default.mp3",
                  },
                },
                audio_metadata: {
                  $mergeObjects: [
                    "$$question.audio_metadata",
                    {
                      file_name: {
                        $ifNull: [
                          "$$question.audio_metadata.file_name",
                          "default_audio.mp3",
                        ],
                      },
                      file_size: {
                        $ifNull: ["$$question.audio_metadata.file_size", 0],
                      },
                      mime_type: {
                        $ifNull: [
                          "$$question.audio_metadata.mime_type",
                          "audio/mp3",
                        ],
                      },
                      uploaded_at: {
                        $ifNull: [
                          "$$question.audio_metadata.uploaded_at",
                          "$$NOW",
                        ],
                      },
                    },
                  ],
                },
                question_text: "$$question.question_text",
                options: "$$question.options",
                correct_answer: "$$question.correct_answer",
              },
            },
          },
        },
      },
      {
        $addFields: {
          visibility: {
            $switch: {
              branches: [
                {
                  case: {
                    $or: ["$is_duplicate", { $not: "$is_signature_valid" }],
                  },
                  then: "rejected",
                },
                {
                  case: { $not: "$is_vstep_compliant" },
                  then: "rejected",
                },
                {
                  case: {
                    $and: [
                      "$is_vstep_compliant",
                      "$is_signature_valid",
                      { $not: "$is_duplicate" },
                    ],
                  },
                  then: "ready",
                },
              ],
              default: "pending",
            },
          },
          review_feedback: {
            $cond: {
              if: { $eq: ["$visibility", "rejected"] },
              then: {
                $concatArrays: [
                  {
                    $cond: {
                      if: "$is_duplicate",
                      then: ["Duplicate material."],
                      else: [],
                    },
                  },
                  {
                    $cond: {
                      if: { $not: "$is_signature_valid" },
                      then: ["Invalid signature."],
                      else: [],
                    },
                  },
                  {
                    $cond: {
                      if: { $not: "$is_vstep_compliant" },
                      then: ["Not compliant with VSTEP structure."],
                      else: [],
                    },
                  },
                ],
              },
              else: [],
            },
          },
        },
      },
      {
        $addFields: {
          upload_date: {
            $cond: {
              if: { $eq: ["$upload_date", null] },
              then: "$$NOW",
              else: "$upload_date",
            },
          },
        },
      },
      {
        $merge: {
          into: "collection_practice_materials",
          on: "_id",
          whenMatched: "merge",
          whenNotMatched: "insert",
        },
      },
    ];

    // Run the aggregation pipeline
    const result = await UserTest.aggregate(pipeline);
    await updateUserActivities();
    // Send response
    res.status(200).json({ message: "Process complete", result });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "An error occurred while processing the practice materials.",
    });
  }
};

module.exports = { processPracticeMaterial };
