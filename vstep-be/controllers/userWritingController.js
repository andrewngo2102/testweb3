const UserWriting = require("../models/UserWriting");
const axios = require("axios");
const {
  calculateScoreForEssay,
  getGlobalReactionsAverage,
} = require("../utils/calculateScore");
const mongoose = require("mongoose");
const Card = require("../models/Card");

// Hàm lấy tất cả bài viết
exports.getAll = async (req, res) => {
  try {
    const data = await UserWriting.find();
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Hàm lấy topic ngẫu nhiên
exports.getRandomTopic = async (req, res) => {
  try {
    const result = await mongoose.connection.db
      .collection("collection_writing_topics")
      .aggregate([
        { $match: { status: "active" } },
        { $sample: { size: 1 } },
        {
          $project: {
            _id: 0,
            topic_id: "$_id",
            topic_title: "$title",
            topic_description: "$description",
          },
        },
      ])
      .toArray();

    if (result.length === 0)
      return res.status(404).json({ message: "No topic found" });

    res.json(result[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Hàm save bài viết (bạn đã có)
exports.saveUserWriting = async (req, res) => {
  try {
    const { user_id, topic_id, written_essay } = req.body;

    if (!user_id || !topic_id) {
      return res.status(400).json({
        message: "Thiếu thông tin bắt buộc: user_id và topic_id phải có",
      });
    }
    if (!written_essay) {
      return res
        .status(400)
        .json({ message: "Bạn cần nhập trường 'written_essay'" });
    }

    // ✅ Kiểm tra user_id có tồn tại
    const user = await Card.findOne({ user_id: user_id }); // hoặc { user_id } nếu tên field là vậy
    if (!user) {
      return res.status(400).json({
        message: "user_id không tồn tại trong hệ thống",
      });
    }

    // Kiểm tra xem card_id có tồn tại và thuộc về user_id này không
    // const card = await Card.findOne({ card_id: card_id, user_id: user_id });
    // if (!card) {
    //   console.log("Không tìm thấy card với điều kiện:", { card_id, user_id });
    //   const cardByIdOnly = await Card.findOne({ card_id });
    //   console.log("cardByIdOnly:", cardByIdOnly);
    //   const cardByUserOnly = await Card.findOne({ user_id });
    //   console.log("cardByUserOnly:", cardByUserOnly);
    //   return res.status(400).json({
    //     message: "card_id không tồn tại hoặc không thuộc về user_id này",
    //   });
    // }

    const response = await axios.post("http://localhost:5000/predict", {
      text: written_essay,
    });
    // console.log("Reactions from predict:", response.data);
    const reactions = response.data;

    const avgs = await getGlobalReactionsAverage();

    const total_score = await calculateScoreForEssay(reactions, avgs);

    const writingData = {
      user_id,
      // card_id,
      topic_id: { type: mongoose.Schema.Types.ObjectId, required: true },

      written_essay,
      reactions,
      total_score,
      updated_at: new Date(),
    };

    const saved = await UserWriting.create(writingData);

    res.json({ message: "Bài viết đã được lưu", writing: saved });
  } catch (err) {
    console.error("saveUserWriting error:", err);
    res.status(500).json({ message: err.message });
  }
};

// Hàm lấy danh sách bài viết theo userId và tính tổng điểm
exports.getUserWritingByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ message: "Thiếu user_id" });
    }

    const writings = await UserWriting.aggregate([
      {
        $addFields: {
          topic_object_id: {
            $convert: {
              input: "$topic_id",
              to: "objectId",
              onError: null,
              onNull: null,
            },
          },
        },
      },
      {
        $lookup: {
          from: "collection_writing_topics",
          localField: "topic_object_id",
          foreignField: "_id",
          as: "topic_info",
        },
      },
      {
        $unwind: {
          path: "$topic_info",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 1,
          user_id: 1,
          topic_id: 1,
          written_essay: 1,
          reactions: 1,
          total_score: 1,
          updated_at: 1,
          topic_title: "$topic_info.title",
        },
      },
    ]);

    if (writings.length === 0) {
      return res.status(404).json({ message: "Không có bài viết nào" });
    }

    const totalScore = writings.reduce(
      (sum, item) => sum + (item.total_score || 0),
      0
    );

    res.json({
      total_writings: writings.length,
      total_score: parseFloat(totalScore.toFixed(2)),
      writings,
    });
  } catch (err) {
    console.error("getUserWritingByUserId error:", err);
    res.status(500).json({ message: err.message });
  }
};
