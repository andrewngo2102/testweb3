const mongoose = require("mongoose");

const EliteBenefitsSchema = new mongoose.Schema(
  {
    exclusive_content: { type: Boolean, required: true },
    priority_support: { type: Boolean, required: true },
    discounts: { type: Boolean, required: true },
  },
  { _id: false }
);

const Top10HistorySchema = new mongoose.Schema(
  {
    entered_top10_at: { type: Date, required: true },
    time_in_top10: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const ElitePartnerSchema = new mongoose.Schema(
  {
    user_id: { type: String, required: true, unique: true },
    is_elite_partner: { type: Boolean, required: true },
    eligible_for_elite: { type: Boolean, required: true },
    elite_benefits: { type: EliteBenefitsSchema, required: true },
    top10_history: { type: Top10HistorySchema, required: true },
    status: {
      type: String,
      enum: ["active", "inactive", "revoked"],
      required: true,
    },
    revocation_reason: { type: String, default: null },
    revocation_date: { type: Date, default: null },
    last_verification_date: { type: Date, required: true },
  },
  {
    collection: "collection_elite_partner",
    timestamps: true,
  }
);

module.exports = mongoose.model("ElitePartner", ElitePartnerSchema);
