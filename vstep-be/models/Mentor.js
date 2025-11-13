// models/Mentor.js
const mongoose = require("mongoose");

const mentorSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  user_id: { type: String, required: true, unique: true },
  status: { type: String, required: true, enum: ["active", "inactive"] },
  rank: { type: Number, required: true, min: 1, max: 5 },
  student_count: { type: Number, required: true, min: 0, max: 10 },
  subscription_level: {
    type: String,
    required: true,
    enum: ["free", "medium", "premium"],
  },
  last_rank_update: { type: Date, required: true },
});

module.exports = mongoose.model("Mentor", mentorSchema);
