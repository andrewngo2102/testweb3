// cronJob.js
const cron = require("node-cron");
const mongoose = require("mongoose");
const UserTransaction = require("../models/UserTransaction");
const Card = require("../models/Card");
const RefundLog = require("../models/RefundLog"); // import schema mới
async function watchCardRemainingAttemptsChanges() {
  const pipeline = [
    {
      $match: {
        operationType: "update",
        "updateDescription.updatedFields.remaining_attempts": { $exists: true },
      },
    },
  ];

  const changeStream = Card.watch(pipeline, { fullDocument: "updateLookup" });

  console.log("🔔 Bắt đầu nghe thay đổi remaining_attempts trên Card...");

  changeStream.on("change", async (change) => {
    try {
      const card = change.fullDocument; // Document Card sau khi update

      const session = await mongoose.startSession();
      session.startTransaction();

      try {
        await processPendingTransactions(
          card.user_id,
          card.remaining_attempts,
          session
        );
        await session.commitTransaction();
      } catch (error) {
        await session.abortTransaction();
        console.error("❌ Lỗi khi cập nhật giao dịch:", error);
      } finally {
        session.endSession();
      }
    } catch (error) {
      console.error("❌ Lỗi khi xử lý change stream:", error);
    }
  });

  changeStream.on("error", (err) => {
    console.error("❌ Change stream error:", err);
  });
}

async function processPendingTransactions(
  user_id,
  newRemainingAttempts,
  session
) {
  const now = new Date();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  // Fetch all pending transactions for the user
  const transactions = await UserTransaction.find({
    user_id,
    createdAt: { $gte: today },
    status: "pending",
    transaction_type: "payment",
  }).session(session);

  for (const txn of transactions) {
    const userCard = await Card.findOne({ user_id: txn.user_id }).session(
      session
    );
    if (!userCard) continue;

    const initialRemainingAttempts =
      txn.initial_remaining_attempts ?? newRemainingAttempts;

    // Calculate the number of attempts used
    const attemptsUsed = initialRemainingAttempts - newRemainingAttempts;

    // Ensure we only process up to the number of pending steps
    let stepsToComplete = Math.min(
      attemptsUsed,
      txn.steps.filter((step) => step.status === "pending").length
    );

    // Update steps status
    for (let i = 0; i < txn.steps.length && stepsToComplete > 0; i++) {
      if (txn.steps[i].status === "pending") {
        txn.steps[i].status = "completed";
        txn.steps[i].verified_at = new Date();
        stepsToComplete--;
      }
    }

    // Update initial_remaining_attempts
    txn.initial_remaining_attempts = newRemainingAttempts;

    // Update transaction status
    txn.status = txn.steps.every((step) => step.status === "completed")
      ? "completed"
      : "pending";

    // Save the updated transaction
    await txn.save({ session });

    console.log(
      `📘 Cập nhật giao dịch cho user_id=${txn.user_id}, hoàn thành ${attemptsUsed} bước`
    );

    // Handle refunds at the end of the day
    if (now >= endOfDay) {
      let refundTotal = 0;
      let countFailedSteps = 0;
      let countCompletedSteps = 0;
      let refundNeeded = false;

      for (const step of txn.steps) {
        if (step.status === "pending") {
          step.status = "failed";
          step.verified_at = new Date();
          refundNeeded = true;
          countFailedSteps++;
        } else if (step.status === "completed") {
          countCompletedSteps++;
        }
      }

      if (refundNeeded) {
        const stepCost = Math.floor(txn.amount / txn.steps.length);
        refundTotal = stepCost * countFailedSteps * 0.95;
        userCard.balance += refundTotal;

        txn.status = "refunded";
        txn.refund_info = {
          refunded_amount: refundTotal,
          failed_steps: countFailedSteps,
          completed_steps: countCompletedSteps,
          processed_at: new Date(),
        };

        await txn.save({ session });
        await userCard.save({ session });

        const RefundLog = require("../models/RefundLog");
        const refundLog = new RefundLog({
          transaction_id: txn._id,
          user_id: txn.user_id,
          refunded_amount: refundTotal,
          failed_steps: countFailedSteps,
          completed_steps: countCompletedSteps,
          processed_at: new Date(),
        });

        await refundLog.save({ session });

        console.log(
          `💰 Hoàn tiền ${refundTotal} cho user_id=${txn.user_id} do step pending chưa hoàn thành`
        );
      }
    }
  }
}

// Chạy cronjob mỗi ngày lúc 23:59
// Đảm bảo rằng cronjob này sẽ không chạy nếu không có giao dịch pending nào
// để tránh lãng phí tài nguyên
// Nếu có giao dịch pending, nó sẽ xử lý tất cả các giao dịch đó
// và cập nhật trạng thái của chúng dựa trên remaining_attempts
// Nếu không có giao dịch pending, cronjob sẽ không làm gì cả

function startOtpResetJob() {
  cron.schedule("0 0 * * *", async () => {
    console.log("✅ [Worker] Đã kết nối MongoDB");
    console.log("🚀 [Worker] Đang chạy change stream & cronjob...");
    console.log("🔁 Cronjob kiểm tra giao dịch: Bắt đầu chạy");
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      await processAllPendingTransactionsForRefund(session);
      await session.commitTransaction();
      session.endSession();
      console.log("✅ Cronjob xử lý hoàn tiền xong");
    } catch (err) {
      await session.abortTransaction();
      session.endSession();
      console.error("❌ Cronjob lỗi:", err);
    }
  });
}
async function processAllPendingTransactionsForRefund(session) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  const pendingTxns = await UserTransaction.find({
    // createdAt: { $gte: today, $lte: endOfDay },
    status: "pending",
    transaction_type: "payment",
  }).session(session);

  for (const txn of pendingTxns) {
    const userCard = await Card.findOne({ user_id: txn.user_id }).session(
      session
    );
    if (!userCard) continue;

    let countFailedSteps = 0;
    let countCompletedSteps = 0;

    for (const step of txn.steps) {
      if (step.status === "pending") {
        step.status = "failed";
        step.verified_at = new Date();
        countFailedSteps++;
      } else if (step.status === "completed") {
        countCompletedSteps++;
      }
    }

    if (countFailedSteps === 0) continue;

    const stepCost = Math.floor(txn.amount / txn.steps.length);
    const refundTotal = stepCost * countFailedSteps * 0.55;

    txn.status = "refunded";
    txn.refund_info = {
      refunded_amount: refundTotal,
      failed_steps: countFailedSteps,
      completed_steps: countCompletedSteps,
      processed_at: new Date(),
    };

    userCard.balance += refundTotal;
    userCard.remaining_attempts = 0;

    await txn.save({ session });
    await userCard.save({ session });

    const refundLog = new RefundLog({
      transaction_id: txn._id,
      user_id: txn.user_id,
      refunded_amount: refundTotal,
      failed_steps: countFailedSteps,
      completed_steps: countCompletedSteps,
      processed_at: new Date(),
    });

    await refundLog.save({ session });
  }
}

module.exports = {
  startOtpResetJob,
  watchCardRemainingAttemptsChanges,
  processPendingTransactions,
  processAllPendingTransactionsForRefund, // export thêm hàm này nếu bạn muốn dùng bên ngoài
};
