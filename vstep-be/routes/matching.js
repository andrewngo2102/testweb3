const express = require("express");
const router = express.Router();
// const MatchingEliteLearner = require("../models/MatchingEliteLearner"); // Đường dẫn đến model
// const mongoose = require("mongoose");

// Controller function (đã chuẩn bị sẵn)
const {
  matchEliteLearner,
  getMatchesByUser,
} = require("../controllers/matchingController");

router.post("/match", matchEliteLearner);

// GET /matches/:userId
router.get("/matches/:userId", getMatchesByUser);

module.exports = router;
