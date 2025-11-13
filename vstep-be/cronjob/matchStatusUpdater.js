const cron = require("node-cron");
const MatchingEliteLearner = require("../models/MatchingEliteLearner");

// Cron chạy hàng ngày lúc 00:00:00
cron.schedule("0 0 * * *", async () => {
  const now = new Date();
  console.log(`[CRON] ⚙️  Bắt đầu cập nhật status lúc ${now.toISOString()}`);

  try {
    const result = await MatchingEliteLearner.updateMany(
      {
        status: "active",
        matched_at: { $exists: true, $ne: null },
        $expr: {
          $lte: [
            {
              $dateAdd: {
                startDate: "$matched_at",
                unit: "week",
                amount: 2,
              },
            },
            now,
          ],
        },
      },
      {
        $set: { status: "done" },
      }
    );

    console.log(`[CRON] ✅ Đã cập nhật ${result.modifiedCount} bản ghi.`);
  } catch (error) {
    console.error("[CRON] ❌ Lỗi khi cập nhật status matching:", error);
  }
});
