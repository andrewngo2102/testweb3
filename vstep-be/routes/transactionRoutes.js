// routes/transactionRoutes.js
const express = require("express");
const transactionController = require("../controllers/userTransactionController");

const router = express.Router();

router.post("/process", transactionController.processTransaction);
router.get(
  "/transaction/:user_id",
  transactionController.getTransactionsByUserId
);
router.get("/refundlogs/:user_id", transactionController.getRefundLogByUserId);
module.exports = router;
