const mongoose = require("mongoose");

const { Schema } = mongoose;

const optionSchema = new Schema(
  {
    question_id: { type: String, required: true },
    question_text: { type: String, required: true },
    options: {
      type: [String],
      required: true,
      validate: (v) => v.length >= 3 && v.length <= 5,
    },
    correct_answer: { type: String, required: true },
  },
  { _id: false }
);

const listeningSchema = new Schema(
  {
    part: { type: Number, required: true, min: 1, max: 3 },
    audio_file: { type: String, required: true },
    questions: {
      type: [optionSchema],
      required: true,
      validate: (v) => v.length >= 1 && v.length <= 15,
    },
  },
  { _id: false }
);

const readingSchema = new Schema(
  {
    part: { type: Number, required: true, min: 1, max: 4 },
    passage_id: { type: String, required: true },
    text: { type: String, required: true },
    questions: {
      type: [optionSchema],
      required: true,
      validate: (v) => v.length >= 1 && v.length <= 15,
    },
  },
  { _id: false }
);

const writingSchema = new Schema(
  {
    part: { type: Number, required: true, min: 1, max: 2 },
    prompt: { type: String, required: true },
    sample_answer: { type: String, required: true },
  },
  { _id: false }
);

const speakingSchema = new Schema(
  {
    part: { type: Number, required: true, min: 1, max: 3 },
    prompt: { type: String, required: true },
    sample_answer: { type: String, required: true },
  },
  { _id: false }
);

const practiceMaterialSchema = new Schema(
  {
    _id: { type: String, required: false },
    user_id: { type: String, required: true },
    material_id: { type: String, unique: true, required: true },
    upload_date: { type: Date, required: true },
    level: {
      type: String,
      required: true,
      enum: ["B1", "B2", "C1", "C2"],
    },
    listening: {
      type: [listeningSchema],
      required: true,
      validate: (v) => v.length === 3,
    },
    reading: {
      type: [readingSchema],
      required: true,
      validate: (v) => v.length === 4,
    },
    writing: {
      type: [writingSchema],
      required: true,
      validate: (v) => v.length === 2,
    },
    speaking: {
      type: [speakingSchema],
      required: true,
      validate: (v) => v.length === 3,
    },
    visibility: {
      type: String,
      required: true,
      enum: ["pending", "ready", "rejected"],
    },
    signature: { type: String, required: true },
    attempt_count: { type: Number, required: true, min: 0 },
  },
  {
    timestamps: false,
    versionKey: false,
  }
);

module.exports = mongoose.model(
  "PracticeMaterial",
  practiceMaterialSchema,
  "collection_practice_materials"
);
