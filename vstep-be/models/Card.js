const mongoose = require("mongoose");

const cardSchema = new mongoose.Schema(
  {
    card_id: { type: String, required: true, unique: true },
    user_id: { type: String, required: true },
    public_key: { type: String, required: true },
    qr_code: { type: String, required: true },
    signature: { type: String, required: true },
    status: {
      type: String,
      enum: ["active", "blocked"],
      required: true,
      default: "active",
    },
    balance: { type: Number, min: 0, default: 0 },
    device_id: { type: String, default: null },
    token: { type: String, required: true },
    device_id: { type: String, default: null },
    created_at: { type: Date, required: true, default: Date.now },
    user_OTP: { type: String, match: /^[0-9]{6}$/ },
    remaining_attempts: { type: Number, min: 0, default: 2 },
    hashed_studentID: { type: String, required: true, unique: true },
  },
  { timestamps: true, strict: true }
);

module.exports = mongoose.model("collection_cards", cardSchema);
