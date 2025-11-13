const cron = require("node-cron");
const {
  syncEligibleElitePartners,
  revokeElitePartners,
} = require("../controllers/elitePartnerController");

// Cron: Sync elite partners mỗi 2 tuần (vào thứ Hai 00:00)
cron.schedule("0 0 * * 1", async () => {
  const now = new Date();
  // Chỉ chạy nếu tuần hiện tại là tuần chẵn
  const weekNumber = Math.ceil((now.getDate() - now.getDay() + 1) / 7);
  if (weekNumber % 2 === 0) {
    console.log("🔄 Running syncEligibleElitePartners...");
    await syncEligibleElitePartners(
      {
        // giả lập `req`, `res` nếu cần
        params: {},
        query: {},
        body: {},
      },
      {
        json: (data) => console.log("✅ Sync result:", data),
        status: (code) => ({
          json: (err) => console.error("❌ Sync error:", code, err),
        }),
      }
    );
  }
});

// Cron: Revoke elite partners mỗi 3 tuần (vào Chủ nhật 23:00)
cron.schedule("0 23 * * 0", async () => {
  const now = new Date();
  const weekNumber = Math.ceil((now.getDate() - now.getDay() + 1) / 7);
  if (weekNumber % 3 === 0) {
    console.log("🔄 Running revokeElitePartners...");
    const result = await revokeElitePartners();
    console.log("✅ Revoke result:", result);
  }
});
