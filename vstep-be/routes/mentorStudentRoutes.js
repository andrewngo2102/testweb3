// routes/mentorStudentRoutes.js
const express = require("express");
const mentorStudentController = require("../controllers/mentorStudentController");

const router = express.Router();

// CRUD Routes
router.post("/mentor-students", mentorStudentController.createMentorStudent); // Tạo mối quan hệ mentor-student
router.put(
  "/mentor-students/:id",
  mentorStudentController.updateMentorStudentStatus
); // Cập nhật trạng thái
router.get("/mentor-students", mentorStudentController.getAllMentorStudents); // Lấy tất cả mối quan hệ
router.get(
  "/mentor-students/:id",
  mentorStudentController.getMentorStudentById
); // Lấy một mối quan hệ bằng ID
router.delete(
  "/mentor-students/:id",
  mentorStudentController.deleteMentorStudent
); // Xóa một mối quan hệ

module.exports = router;
