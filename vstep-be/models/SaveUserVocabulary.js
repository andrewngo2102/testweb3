const mongoose = require("mongoose");

const ExampleSentenceSchema = new mongoose.Schema(
  {
    type: String,
  },
  { _id: false }
);

const WordDetailSchema = new mongoose.Schema(
  {
    word: { type: String, required: true },
    partOfSpeech: { type: String },
    translation: { type: String },
    exampleSentences: { type: [String], default: [] },
  },
  { _id: false }
);

const SaveUserVocabularySchema = new mongoose.Schema({
  userID: { type: String, required: true },
  word: { type: [WordDetailSchema], required: true },
  family_word: { type: [WordDetailSchema], default: [] },
  synonyms: { type: [WordDetailSchema], default: [] },
  antonyms: { type: [WordDetailSchema], default: [] },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Auto-update `updatedAt` field when document is modified
SaveUserVocabularySchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("SaveUserVocabulary", SaveUserVocabularySchema);
