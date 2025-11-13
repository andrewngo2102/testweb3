// cronjob/matchingJob.js
const { autoMatch } = require("../controllers/matchingEliteLearnerController");

(async () => {
  try {
    // Gọi autoMatch mà không cần req/res
    await autoMatch();
  } catch (err) {
    console.error("Cron autoMatch failed:", err);
  }
})();
