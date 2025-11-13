const express = require("express");
const router = express.Router();
const systemRevenueController = require("../controllers/systemRevenueController");

// GET /api/system-revenue/calculate
router.get(
  "/system-revenue/calculate",
  systemRevenueController.calculateDailyRevenue
);

module.exports = router;
