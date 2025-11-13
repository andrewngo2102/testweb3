const WritingTopic = require('../models/WritingTopic');

// Lấy tất cả topic
exports.getAll = async (req, res) => {
  try {
    const topics = await WritingTopic.find();
    res.json(topics);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Lấy random 1 topic (chủ đề)
exports.getRandom = async (req, res) => {
  try {
    const result = await WritingTopic.aggregate([{ $sample: { size: 1 } }]);
    if (!result.length) return res.status(404).json({ message: "No topic found" });
    res.json(result[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Lấy 1 topic theo id
exports.getById = async (req, res) => {
  try {
    const topic = await WritingTopic.findById(req.params.id);
    if (!topic) return res.status(404).json({ message: "Topic not found" });
    res.json(topic);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Thêm mới topic
exports.create = async (req, res) => {
  try {
    const { _id, topic_id, title, description } = req.body;
    const newTopic = new WritingTopic({ _id, topic_id, title, description });
    await newTopic.save();
    res.status(201).json(newTopic);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Update topic
exports.update = async (req, res) => {
  try {
    const topic = await WritingTopic.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!topic) return res.status(404).json({ message: "Topic not found" });
    res.json(topic);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Xóa topic
exports.delete = async (req, res) => {
  try {
    const topic = await WritingTopic.findByIdAndDelete(req.params.id);
    if (!topic) return res.status(404).json({ message: "Topic not found" });
    res.json({ message: "Topic deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
