const mongoose = require("mongoose");
const Card = require("../models/Card");
const UserTransaction = require("../models/UserTransaction");

exports.refundUnfinishedTransactions = async () => {
  try {
    const pendingTxns = await UserTransaction.find({
      status: "pending",
      "steps.status": "pending",
    });

    console.log("🚀 Đang thực hiện hoàn tiền...");

    for (const txn of pendingTxns) {
      const card = await Card.findOne({ card_id: txn.card_id });
      if (!card) continue;

      // ✅ Đếm số bước chưa hoàn thành
      const failedStepsCount = txn.steps.filter(
        (step) => step.status === "pending"
      ).length;

      // ✅ Đánh dấu toàn bộ step pending → failed
      txn.steps.forEach((step) => {
        if (step.status === "pending") step.status = "failed";
      });

      // ✅ Tính số lần đã làm (tức là: 5 - remaining_attempts)
      const stepsCompleted = 5 - card.remaining_attempts;

      // ✅ Tính tiền hoàn = số bước chưa làm × (95% giá trị mỗi bước)
      const refundPerStep = (txn.amount / 5) * 0.95;
      const refundAmount = (5 - stepsCompleted) * refundPerStep;

      // ✅ Cộng tiền hoàn vào thẻ
      card.balance += refundAmount;

      txn.status = "refunded";

      await card.save();
      await txn.save();

      console.log(
        `💸 Hoàn tiền giao dịch: ${txn._id}, số tiền: ${refundAmount.toFixed(
          2
        )}`
      );
    }

    // ✅ Sau khi hoàn tất hoàn tiền → set remaining_attempts = 0
    console.log("🔒 Set remaining_attempts = 0 sau khi hoàn tiền...");
    const result = await Card.updateMany(
      {},
      { $set: { remaining_attempts: 0 } }
    );
    console.log(
      `🔁 Đặt remaining_attempts = 0 cho ${result.modifiedCount} người dùng`
    );
  } catch (error) {
    console.error("❌ Lỗi hoàn tiền:", error.message);
  }
};
