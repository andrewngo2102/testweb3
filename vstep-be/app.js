const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes");
const userLoginRoutes = require("./routes/userLoginRoutes");
const cardRoutes = require("./routes/cardRoutes");
const testRoutes = require("./routes/testRoutes");
const userTestRoutes = require("./routes/userTestRoutes");
const userUploadTestRoutes = require("./routes/userUploadTestRoutes");
const practiceMaterialRoutes = require("./routes/practiceMaterialRoutes");
const userPracticeResultRoutes = require("./routes/userPracticeResultRoutes");
const leaderboardRoutes = require("./routes/leaderboardRoutes");
const mentorRoutes = require("./routes/mentorRoutes");
const mentorStudentRoutes = require("./routes/mentorStudentRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const saveUserVocabularyRoutes = require("./routes/saveUserVocabularyRoutes");
const errorHandler = require("./middlewares/errorHandler");
const writingTopicRoutes = require("./routes/writingTopicRoutes");
const userWritingRoutes = require("./routes/userWritingRoutes");
const systemRevenueRoutes = require("./routes/systemRevenueRoutes");
const elitePartnerRoutes = require("./routes/elitePartnerRoutes");
const matchingEliteLearnerRoutes = require("./routes/matchingEliteLearnerRoutes");
const eliteRewardRoutes = require("./routes/eliteRewardRoutes");
const rechargeCodeRoutes = require("./routes/rechargeCodeRoutes");
const materialsUserDoneRoutes = require("./routes/materialsUserDoneRoutes");
require("./cronjob/resetLeaderboard");
require("./cronjob/calculateDailyRevenueJob");
require("./cronjob/index");
require("./cronjob/resetLeaderboard");
require("./cronjob/matchStatusUpdater");
const {
  watchCardRemainingAttemptsChanges,
  startOtpResetJob,
} = require("./cronjob/resetOtpJob");
const cors = require("cors");
const matching = require("./routes/matching");
dotenv.config();

// Kết nối cơ sở dữ liệu
connectDB();
watchCardRemainingAttemptsChanges();
startOtpResetJob();

const app = express();

// Middleware
// app.use(express.json());
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Route chính
app.use("/api", userRoutes);
app.use("/api", userLoginRoutes);
app.use("/api", cardRoutes);
app.use("/api", testRoutes);
app.use("/api", userTestRoutes);
app.use("/api", userUploadTestRoutes);
app.use("/api", practiceMaterialRoutes);
app.use("/api", materialsUserDoneRoutes);
app.use("/api", userPracticeResultRoutes);
app.use("/api", leaderboardRoutes);
app.use("/api", mentorRoutes);
app.use("/api", mentorStudentRoutes);
app.use("/api", transactionRoutes);
app.use("/api", saveUserVocabularyRoutes);
app.use("/api", writingTopicRoutes);
app.use("/api", userWritingRoutes);
app.use("/api", systemRevenueRoutes);
app.use("/api", elitePartnerRoutes);
app.use("/api", matchingEliteLearnerRoutes);
app.use("/api", eliteRewardRoutes);
app.use("/api", rechargeCodeRoutes);
app.use("/api", matching);
// Middleware xử lý lỗi
app.use(errorHandler);

module.exports = app;
