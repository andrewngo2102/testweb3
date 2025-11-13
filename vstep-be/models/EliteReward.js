const mongoose = require("mongoose");

const eliteRewardSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    elite_id: { type: String, required: true },
    partner_id: { type: String, required: true },
    reward_amount: { type: Number, required: true, min: 0 },
    reward_percentage: { type: Number, required: true, min: 0, max: 1 },
    rank_improvement: { type: Number, required: true, min: 0 },
    reward_date: { type: Date, required: true },
    description: { type: String, required: true },
    is_processed: { type: Boolean, default: false },
  },
  { collection: "collection_elite_rewards" }
);

module.exports = mongoose.model("EliteReward", eliteRewardSchema);
