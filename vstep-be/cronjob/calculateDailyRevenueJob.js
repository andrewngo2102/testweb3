const cron = require("node-cron");
const {
  calculateDailyRevenueLogic,
  calculateMothlyRevenueLogic,
} = require("../controllers/systemRevenueController");

//tự động tính doanh thu mỗi 0:05AM
cron.schedule(
  "0 0 * * *",
  // "*/1 * * * *", // test mỗi phút
  async () => {
    try {
      const result = await calculateDailyRevenueLogic();
      console.log("✔️ Cronjob tính doanh thu trong ngày đã chạy:", result);
    } catch (err) {
      console.error("❌ Cronjob thất bại:", err.message);
    }
  },
  {
    timezone: "Asia/Ho_Chi_Minh",
  }
);
cron.schedule(
  "0 0 1 * *",
  // "*/1 * * * *", // test mỗi phút
  async () => {
    try {
      const result = await calculateMothlyRevenueLogic();
      console.log("✔️ Cronjob tính doanh thu trong ngày đã chạy:", result);
    } catch (err) {
      console.error("❌ Cronjob thất bại:", err.message);
    }
  },
  {
    timezone: "Asia/Ho_Chi_Minh",
  }
);
