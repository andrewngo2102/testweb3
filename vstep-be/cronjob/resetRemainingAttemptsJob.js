const mongoose = require("mongoose");
const Card = require("../models/Card");

exports.resetRemainingAttempts = async () => {
  try {
    // Bước 1: Reset về 0
    const zeroResult = await Card.updateMany(
      { remaining_attempts: { $gt: 0 } },
      { $set: { remaining_attempts: 0 } }
    );
    console.log(
      `🔁 Đặt remaining_attempts = 0 cho ${zeroResult.modifiedCount} người dùng`
    );

    // Bước 2: Reset lại thành 2
    const resetResult = await Card.updateMany(
      {},
      { $set: { remaining_attempts: 2 } }
    );
    console.log(
      `🔁 Reset remaining_attempts = 2 cho ${resetResult.modifiedCount} người dùng`
    );
  } catch (error) {
    console.error("❌ Error resetting remaining_attempts:", error.message);
  }
};
