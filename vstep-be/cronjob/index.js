const cron = require("node-cron");
const { resetRemainingAttempts } = require("./resetRemainingAttemptsJob");
const { refundUnfinishedTransactions } = require("./refundIncompleteStepsJob");

// ⏰ 11:59 mỗi ngày
cron.schedule(
  "0 0 * * *", // Chạy mỗi phút (dùng cho dev/test)
  async () => {
    console.log("Đang chạy theo giờ VN...");
    console.log("Trước khi hoàn tiền");
    await refundUnfinishedTransactions();
    console.log("Sau khi hoàn tiền");
    console.log("🔒 Set remaining_attempts = 0 sau khi hoàn tiền...");
    const result = await Card.updateMany(
      {},
      { $set: { remaining_attempts: 0 } }
    );
    console.log(
      `🔁 Đặt remaining_attempts = 0 cho ${result.modifiedCount} người dùng`
    );

    console.log("Trước khi reset attempts");
    await resetRemainingAttempts();
    console.log("Sau khi reset attempts");
  },
  {
    timezone: "Asia/Ho_Chi_Minh",
  }
);
console.log("Cronjob reset đã được khởi động thành công!");
