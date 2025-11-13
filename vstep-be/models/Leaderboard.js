const mongoose = require('mongoose');

const Top10HistorySchema = new mongoose.Schema({
  entered_top10_at: { type: Date, default: null },
  time_in_top10: { type: Number, default: 0 }, // in days
}, { _id: false });

const LeaderboardSchema = new mongoose.Schema({
  _id: String,
  user_id: { type: String, required: true, unique: true },
  leaderboard_score: { type: Number, min: 0, required: true },
  rank: { type: Number, min: 1, required: true },
  current_streak: { type: Number, min: 0, required: true },
  longest_streak: { type: Number, min: 0, required: true },
  last_rank: { type: Number, min: 1, required: true },
  top10_history: { type: Top10HistorySchema, required: true },
  last_reset_time: { type: Date, required: true }
}, { collection: 'collection_leaderboard' });

module.exports = mongoose.model('Leaderboard', LeaderboardSchema);
  