const mongoose = require("mongoose");

const refundLogSchema = new mongoose.Schema({
  transaction_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "UserTransaction",
    required: true,
  },
  user_id: { type: String, required: true },
  refunded_amount: { type: Number, required: true },
  failed_steps: { type: Number, required: true },
  completed_steps: { type: Number, required: true },
  processed_at: { type: Date, default: Date.now },
});

const RefundLog = mongoose.model("RefundLog", refundLogSchema);
module.exports = RefundLog;
