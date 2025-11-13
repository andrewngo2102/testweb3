// routes/mentorRoutes.js
const express = require("express");
const mentorController = require("../controllers/mentorController");

const router = express.Router();

// CRUD Routes
router.post("/mentors/update", mentorController.updateMentors); // Cập nhật mentor
router.get("/mentors", mentorController.getAllMentors); // Lấy tất cả mentor
router.get("/mentors/:id", mentorController.getMentorById); // Lấy một mentor bằng ID
router.put("/mentors/:id", mentorController.updateMentor); // Cập nhật một mentor
router.delete("/mentors/:id", mentorController.deleteMentor); // Xóa một mentor

module.exports = router;
