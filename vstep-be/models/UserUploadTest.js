const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    question_id: { type: String, required: true },
    question_text: { type: String, required: true },
    options: {
      type: [String],
      required: true,
      validate: [
        (val) => val.length >= 3 && val.length <= 5,
        "Must have 3 to 5 options",
      ],
    },
    correct_answer: { type: String, required: true },
    audio_file: { type: String }, // only used in listening
  },
  { _id: false }
);

const listeningPartSchema = new mongoose.Schema(
  {
    part: { type: Number, required: true, min: 1, max: 3 },
    questions: {
      type: [questionSchema],
      required: true,
      validate: [
        (val) => val.length >= 1 && val.length <= 15,
        "Must have 1 to 15 questions",
      ],
    },
  },
  { _id: false }
);

const readingPartSchema = new mongoose.Schema(
  {
    part: { type: Number, required: true, min: 1, max: 4 },
    passage_id: { type: String, required: true },
    text: { type: String, required: true },
    questions: {
      type: [questionSchema],
      required: true,
      validate: [
        (val) => val.length >= 1 && val.length <= 15,
        "Must have 1 to 15 questions",
      ],
    },
  },
  { _id: false }
);

const writingPartSchema = new mongoose.Schema(
  {
    part: { type: Number, required: true, min: 1, max: 2 },
    prompt: { type: String, required: true },
    sample_answer: { type: String, required: true },
  },
  { _id: false }
);

const speakingPartSchema = new mongoose.Schema(
  {
    part: { type: Number, required: true, min: 1, max: 3 },
    prompt: { type: String, required: true },
    sample_answer: { type: String, required: true },
  },
  { _id: false }
);

const PracticeMaterialSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    user_id: { type: String, required: true },
    material_id: { type: String, required: true },
    upload_date: { type: Date, required: true },
    level: {
      type: String,
      enum: ["B1", "B2", "C1", "C2"],
      required: true,
    },
    listening: {
      type: [listeningPartSchema],
      validate: [
        (val) => val.length === 3,
        "Listening must have exactly 3 parts",
      ],
      required: true,
    },
    reading: {
      type: [readingPartSchema],
      validate: [
        (val) => val.length === 4,
        "Reading must have exactly 4 parts",
      ],
      required: true,
    },
    writing: {
      type: [writingPartSchema],
      validate: [
        (val) => val.length === 2,
        "Writing must have exactly 2 parts",
      ],
      required: true,
    },
    speaking: {
      type: [speakingPartSchema],
      validate: [
        (val) => val.length === 3,
        "Speaking must have exactly 3 parts",
      ],
      required: true,
    },
    visibility: {
      type: String,
      enum: ["pending", "ready", "rejected"],
      required: true,
    },
    signature: { type: String, required: true },
    attempt_count: { type: Number, required: true, min: 0 },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "collection_practice_materials",
  PracticeMaterialSchema
);
