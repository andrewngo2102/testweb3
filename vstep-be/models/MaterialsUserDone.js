// models/materialsUserDone.model.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const answerSchema = new Schema(
  {
    question_id: { type: String, required: true },
    user_answer: { type: String, required: true },
    user_answer_raw: { type: String, required: false },
    // correct_answer: { type: String, required: true },
  },
  { _id: false }
);
const partSchema = new Schema(
  {
    part: { type: Number, min: 1, max: 4, required: true },
    questions: { type: [answerSchema], default: [] },
  },
  { _id: false }
);

const writingSchema = new Schema(
  {
    prompt: { type: String, required: true },
    user_answer: { type: String },
  },
  { _id: false }
);

const speakingSchema = new Schema(
  {
    question_id: { type: String, required: true },
    prompt: { type: String, required: true },
    user_audio: { type: String }, // base64 string
  },
  { _id: false }
);

const sectionDataSchema = new Schema(
  {
    listening: { type: [partSchema], default: undefined },
    reading: { type: [partSchema], default: undefined },
    writing: { type: [writingSchema], default: undefined },
    speaking: { type: [speakingSchema], default: undefined },
  },
  { _id: false }
);

const MaterialsUserDoneSchema = new Schema(
  {
    user_id: {
      type: String,
      required: true,
      description: "ID người dùng đã hoàn thành phần thi.",
    },
    material_id: {
      type: String,
      required: true,
      description: "ID của đề ôn tập.",
    },
    section: {
      type: String,
      enum: ["listening", "reading", "writing", "speaking"],
      required: true,
      description: "Kỹ năng thi.",
    },
    part: {
      type: Number,
      min: 1,
      max: 4,
      required: true,
      description: "Phần nhỏ trong kỹ năng thi.",
    },
    submission_time: {
      type: Date,
      required: true,
      description: "Thời gian người dùng nộp bài.",
    },
    data: {
      type: sectionDataSchema,
      required: true,
    },
    material_count: {
      type: Number,
      min: 0,
      required: true,
      description: "Số lượng bài tập người dùng đã làm trong ngày.",
    },
    remaining_attempts: {
      type: Number,
      min: 0,
      required: true,
      description: "Số lượt làm bài còn lại.",
    },
    last_reset_time: {
      type: Date,
      required: true,
      description: "Thời gian cuối cùng reset hạn ngạch.",
    },
    is_completed: {
      type: Boolean,
      required: true,
      description: "Trạng thái hoàn thành phần thi.",
    },
  },
  {
    collection: "collection_materials_user_done",
    timestamps: true,
  }
);

module.exports = mongoose.model("MaterialsUserDone", MaterialsUserDoneSchema);
