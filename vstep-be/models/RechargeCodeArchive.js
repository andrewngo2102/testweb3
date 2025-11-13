const mongoose = require("mongoose");
const rechargeCodeArchiveSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    amount: {
      type: Number,
      enum: [10000, 20000, 50000, 100000, 200000, 500000],
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "used"],
      default: "active",
    },
    created_at: { type: Date, default: Date.now },
    used_at: { type: Date, default: null },
  },
  { collection: "collection_recharge_codes_archive" }
);

module.exports = mongoose.model(
  "RechargeCodeArchive",
  rechargeCodeArchiveSchema
);
