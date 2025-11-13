// models/MentorStudent.js
const mongoose = require("mongoose");

const mentorStudentSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  mentor_id: { type: String, required: true },
  student_id: { type: String, required: true },
  start_date: { type: Date, required: true },
  end_date: { type: Date },
  status: {
    type: String,
    required: true,
    enum: ["active", "completed", "cancelled"],
  },
});

module.exports = mongoose.model("MentorStudent", mentorStudentSchema);
