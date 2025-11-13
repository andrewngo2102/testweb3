const express = require("express");
const router = express.Router();
const rechargeCodeController = require("../controllers/rechargeCodeController");

// Tạo mã mới
router.post("/recharge-codes/", rechargeCodeController.createRechargeCode);

// Sử dụng mã nạp tiền
router.post(
  "/recharge-codes/redeem",
  rechargeCodeController.redeemRechargeCode
);

// Lấy danh sách mã
router.get("/recharge-codes/", rechargeCodeController.getAllRechargeCodes);

module.exports = router;
