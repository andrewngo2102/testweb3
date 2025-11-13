const mongoose = require("mongoose");

const listeningQuestionSchema = new mongoose.Schema(
  {
    question_id: { type: String, required: true },
    question_text: { type: String, required: true },
    options: { type: [String], required: true },
    correct_answer: { type: String, required: true },
  },
  { _id: false }
);

const readingQuestionSchema = new mongoose.Schema(
  {
    question_id: { type: String, required: true },
    question_type: {
      type: String,
      enum: ["multiple_choice", "short_answer"],
      required: true,
    },
    question_text: { type: String, required: true },
    options: {
      type: [String],
      validate: {
        validator: function (val) {
          return !val || val.length === 4; // optional, only if exists, must be 4
        },
        message: "Options must have exactly 4 items.",
      },
    },
    correct_answer: { type: String, required: true },
  },
  { _id: false }
);

const passageSchema = new mongoose.Schema(
  {
    passage_id: { type: String, required: true },
    question_text: { type: String, required: true },
    questions: { type: [readingQuestionSchema], required: true },
  },
  { _id: false }
);

const testSchema = new mongoose.Schema({
  test_id: { type: String, required: true },
  test_type: { type: String, enum: ["listening", "reading"], required: true },
  level: {
    type: String,
    required: true,
    enum: ["B1", "B2", "C1", "C2"],
    validate: {
      validator: function (val) {
        if (this.test_type === "reading") {
          return ["B1", "B2", "C1"].includes(val);
        }
        return true;
      },
      message: "Reading tests must have level B1, B2, or C1.",
    },
  },
  url_audio: {
    type: String,
    validate: {
      validator: function (val) {
        if (this.test_type === "listening") return !!val;
        return !val;
      },
      message: "Only listening tests must have url_audio.",
    },
  },
  instructions: {
    type: String,
    validate: {
      validator: function (val) {
        if (this.test_type === "reading") return !!val;
        return !val;
      },
      message: "Only reading tests must have instructions.",
    },
  },
  questions: {
    type: [listeningQuestionSchema],
    validate: {
      validator: function (val) {
        if (this.test_type === "listening")
          return Array.isArray(val) && val.length > 0;
        return !val || val.length === 0;
      },
      message:
        "Listening tests must have questions. Reading tests should not have them.",
    },
  },
  passages: {
    type: [passageSchema],
  },
});

const Test = mongoose.model("collection_tests", testSchema);
module.exports = Test;
