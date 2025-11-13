const mongoose = require("mongoose");

// Define the UserData Schema based on the JSON Schema
const userDataSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true,
      description: "The unique identifier of the document in MongoDB.",
    },
    user_id: {
      type: String,
      required: true,
      unique: true,
      description: "The unique user identifier.",
    },
    card_id: {
      type: String,
      required: true,
      unique: true,
      description: "Mã định danh duy nhất của thẻ",
    },
    created_at: {
      type: Date,
      required: true,
      description: "Thời gian tạo tài khoản.",
      default: Date.now,
    },
    total_score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      description: "Tổng điểm đạt được bởi người dùng (điểm thi đầu vào).",
    },
    avg_score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      description: "Điểm trung bình của người dùng (điểm thi đầu vào).",
    },
    new_level: {
      type: String,
      required: true,
      enum: ["B1", "B2", "C1", "C2"],
      description: "Trình độ mới sau bài test (điểm thi đầu vào).",
    },

    mentor_id: {
      type: String,
      nullable: true,
      description: "Bắt buộc nếu category là 'mentor' hoặc 'mentor_user_pair'.",
    },

    category: {
      type: String,
      required: true,
      enum: ["user", "mentor", "mentor_user_pair"],
      description: "Loại danh mục: user, mentor, hoặc cặp mentor-học viên.",
      default: "user",
    },
    award_category: {
      type: String,
      enum: [
        "most_active_solver",
        "top_contributor",
        "best_mentor_student_pair",
      ],
      description:
        "Hạng mục giải thưởng: Người giải đề nhiều nhất, Người đăng bài nhiều nhất, hoặc Cặp mentor-học viên xuất sắc nhất.",
    },
  },
  { timestamps: true }
);

// Ensure that index on user_id and card_id is unique in the database
userDataSchema.index({ user_id: 1 }, { unique: true });
userDataSchema.index({ card_id: 1 }, { unique: true });

// Create the model
const UserData = mongoose.model("collection_users", userDataSchema);

module.exports = UserData;
