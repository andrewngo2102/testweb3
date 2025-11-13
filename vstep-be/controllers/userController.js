const Card = require("../models/Card");
const UserTest = require("../models/UserTest");
const PracticeMaterialSchema = require("../models/UserUploadTest");
// const Mentorship = require("../models/Mentorship");
// const Transaction = require("../models/Transaction");

// GET /api/users/:user_id
const getUserById = async (req, res) => {
  try {
    const { user_id } = req.params;

    // Truy vấn song song để tối ưu
    const [user, card, tests, practiceMaterials] = await Promise.all([
      Card.findOne({ user_id }), // Tìm card theo user_id
      UserTest.find({ user_id }), // Tìm tất cả test của user
      PracticeMaterialSchema.find({ user_id }), // Tìm tất cả practice materials của user
    ]);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Tính tổng điểm và điểm trung bình từ lịch sử làm test
    const totalScore = tests.reduce((sum, t) => sum + (t.total_score || 0), 0);
    const avgScore = tests.length > 0 ? totalScore / tests.length : 0;

    // Lấy level mới nhất từ test cuối cùng (theo submission_time)
    const sortedTests = tests.sort(
      (a, b) => new Date(b.submission_time) - new Date(a.submission_time)
    );
    const newLevel = sortedTests[0]?.new_level || null;

    // Gộp thông tin trả về client
    const fullProfile = {
      ...user.toObject(),
      card_data: card || null, // Thông tin thẻ người dùng
      practice_summary: {
        total_score: totalScore,
        avg_score: Number(avgScore.toFixed(2)),
        new_level: newLevel,
      },
      tests,
      practice_materials: practiceMaterials,
    };

    res.status(200).json(fullProfile);
  } catch (err) {
    console.error("❌ Error aggregating user:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = {
  getUserById,
};
