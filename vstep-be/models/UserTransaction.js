const mongoose = require("mongoose");

const userTransactionSchema = new mongoose.Schema(
  {
    user_id: { type: String, required: true },
    transaction_type: {
      type: String,
      enum: ["deposit", "payment", "reward"],
      required: true,
    },
    amount: {
      type: Number,
      min: 10000,
      max: 1000000,
      required: true,
    },
    description: { type: String, required: true },
    created_at: { type: Date, default: Date.now, required: true },
    card_id: { type: String, sparse: true },
    signature: { type: String },
    initial_remaining_attempts: { type: Number },

    // public_key: { type: String },
    status: {
      type: String,
      enum: ["pending", "completed", "refunded", "failed"],
      default: "pending",
    },
    // user_OTP: {
    //   bsonType: "string",
    //   pattern: "^[0-9]{6}$",
    //   description: "Mã OTP do người dùng nhập, phải là số có 6 chữ số.",
    // },
    steps: [
      {
        step_id: String,
        attempts_added: Number,
        status: {
          type: String,
          enum: ["pending", "completed", "failed", "refunded"],
          default: "pending",
        },
        verified_at: Date,
      },
    ],
  },
  {
    timestamps: true,
    strict: true,
    collection: "collection_user_transactions",
  }
);

module.exports = mongoose.model("UserTransaction", userTransactionSchema);
