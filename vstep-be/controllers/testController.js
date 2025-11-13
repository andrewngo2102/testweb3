// controllers/testController.js
const mongoose = require("mongoose");
const Test = require("../models/Test");
const User = require("../models/User");

// Create a new test
exports.createTest = async (req, res) => {
  try {
    const { test_id, test_type, questions, level, instructions, passages } =
      req.body;

    // Nếu có file audio được upload, lấy đường dẫn
    let url_audio = undefined;
    if (req.file) {
      url_audio = `/uploads/audio/${req.file.filename}`;
    }

    const newTest = new Test({
      _id: new mongoose.Types.ObjectId().toString(),
      test_id,
      test_type,
      url_audio,
      questions,
      level,
      instructions,
      passages,
    });

    await newTest.save();

    res
      .status(201)
      .json({ message: "Test created successfully", test: newTest });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error creating test", error: error.message });
  }
};

// Get all tests
exports.getAllTests = async (req, res) => {
  try {
    const tests = await Test.find();
    res.status(200).json({ tests });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching tests", error: error.message });
  }
};

// Get a single test by ID
exports.getTestById = async (req, res) => {
  try {
    const test = await Test.findById(req.params.id);
    if (!test) {
      return res.status(404).json({ message: "Test not found" });
    }
    res.status(200).json({ test });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching test", error: error.message });
  }
};

// Update a test by ID
exports.updateTest = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const updatedTest = await Test.findByIdAndUpdate(id, updateData, {
      new: true,
    });
    if (!updatedTest) {
      return res.status(404).json({ message: "Test not found" });
    }
    res
      .status(200)
      .json({ message: "Test updated successfully", test: updatedTest });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating test", error: error.message });
  }
};

// Delete a test by ID
exports.deleteTest = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedTest = await Test.findByIdAndDelete(id);
    if (!deletedTest) {
      return res.status(404).json({ message: "Test not found" });
    }
    res.status(200).json({ message: "Test deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting test", error: error.message });
  }
};
