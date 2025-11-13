const mongoose = require("mongoose");

const WritingTopicSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
  },
  { collection: "collection_writing_topics" }
);

module.exports = mongoose.model("WritingTopic", WritingTopicSchema);
