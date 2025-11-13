// controllers/mentorStudentController.js
const MentorStudent = require("../models/MentorStudent");

// Tạo mối quan hệ mentor-student
exports.createMentorStudent = async (req, res) => {
  try {
    const { mentor_id, student_id, start_date, status } = req.body;

    const newMentorStudent = new MentorStudent({
      _id: new mongoose.Types.ObjectId().toString(),
      mentor_id,
      student_id,
      start_date,
      status,
    });

    await newMentorStudent.save();

    res
      .status(201)
      .json({
        message: "Mentor-student relationship created successfully",
        mentorStudent: newMentorStudent,
      });
  } catch (error) {
    res
      .status(500)
      .json({
        message: "Error creating mentor-student relationship",
        error: error.message,
      });
  }
};

// Cập nhật trạng thái của mối quan hệ mentor-student
exports.updateMentorStudentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updatedMentorStudent = await MentorStudent.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updatedMentorStudent) {
      return res
        .status(404)
        .json({ message: "Mentor-student relationship not found" });
    }

    res
      .status(200)
      .json({
        message: "Mentor-student relationship updated successfully",
        mentorStudent: updatedMentorStudent,
      });
  } catch (error) {
    res
      .status(500)
      .json({
        message: "Error updating mentor-student relationship",
        error: error.message,
      });
  }
};

// Lấy tất cả mối quan hệ mentor-student
exports.getAllMentorStudents = async (req, res) => {
  try {
    const mentorStudents = await MentorStudent.find();
    res.status(200).json({ mentorStudents });
  } catch (error) {
    res
      .status(500)
      .json({
        message: "Error fetching mentor-student relationships",
        error: error.message,
      });
  }
};

// Lấy một mối quan hệ mentor-student bằng ID
exports.getMentorStudentById = async (req, res) => {
  try {
    const { id } = req.params;
    const mentorStudent = await MentorStudent.findById(id);
    if (!mentorStudent) {
      return res
        .status(404)
        .json({ message: "Mentor-student relationship not found" });
    }
    res.status(200).json({ mentorStudent });
  } catch (error) {
    res
      .status(500)
      .json({
        message: "Error fetching mentor-student relationship",
        error: error.message,
      });
  }
};

// Xóa một mối quan hệ mentor-student bằng ID
exports.deleteMentorStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedMentorStudent = await MentorStudent.findByIdAndDelete(id);
    if (!deletedMentorStudent) {
      return res
        .status(404)
        .json({ message: "Mentor-student relationship not found" });
    }
    res
      .status(200)
      .json({ message: "Mentor-student relationship deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({
        message: "Error deleting mentor-student relationship",
        error: error.message,
      });
  }
};
