const mongoose = require("mongoose");
const UserTransaction = require("../models/UserTransaction");
const RefundLog = require("../models/RefundLog");
const Card = require("../models/Card");
const { processPendingTransactions } = require("../cronjob/resetOtpJob");

exports.processTransaction = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const {
      user_id,
      transaction_type,
      amount,
      description,
      user_OTP,
      signature,
    } = req.body;

    if (!user_id || !user_OTP) {
      throw new Error("Thiếu user_id hoặc OTP");
    }

    const card = await Card.findOne({ user_id }).session(session);
    if (!card) throw new Error("Không tìm thấy thẻ cho user_id này");

    // === BƯỚC 1: XÁC THỰC OTP ===
    if (card.user_OTP !== user_OTP) {
      throw new Error("OTP không hợp lệ");
    }

    // Nếu chưa có signature, yêu cầu gửi tiếp
    if (!signature) {
      await session.commitTransaction();
      session.endSession();
      return res.status(200).json({
        status: "otp_verified",
        message: "OTP hợp lệ. Vui lòng gửi chữ ký (signature) để tiếp tục.",
      });
    }

    // === BƯỚC 2: XÁC THỰC CHỮ KÝ ===
    if (signature !== card.signature) {
      throw new Error("Chữ ký không khớp");
    }

    if (!["deposit", "payment", "reward"].includes(transaction_type)) {
      throw new Error("Loại giao dịch không hợp lệ");
    }
    if (amount < 10000 || amount > 1000000) {
      throw new Error("Số tiền không hợp lệ (phải từ 10.000 đến 1.000.000)");
    }

    const stepCount = 5;
    const stepCost = Math.floor(amount / stepCount);

    // Kiểm tra số dư nếu payment
    if (transaction_type === "payment" && card.balance < amount) {
      throw new Error(
        `Số dư không đủ. Cần tối thiểu ${amount}, hiện tại: ${card.balance}`
      );
    }

    // Khởi tạo các step với status = pending, attempts_added = 0
    const steps = Array.from({ length: stepCount }).map((_, i) => ({
      step_id: `step_${i + 1}`,
      status: "pending",
      attempts_added: 1,
      verified_at: null,
    }));

    // Tạo transaction với trạng thái pending ban đầu
    const txn = new UserTransaction({
      user_id,
      transaction_type,
      amount,
      description,
      status: "pending",
      signature: card.signature,
      steps,
      initial_remaining_attempts: card.remaining_attempts,
    });

    // Cập nhật số dư ngay lập tức nếu payment
    if (transaction_type === "payment") {
      card.balance -= amount;
    } else if (
      transaction_type === "deposit" ||
      transaction_type === "reward"
    ) {
      card.balance += amount;
    }

    // Tăng remaining_attempts thêm 1 sau khi tạo giao dịch thành công (ngoại trừ failed)
    card.remaining_attempts += 5;

    await txn.save({ session });
    await card.save({ session });

    await processPendingTransactions(user_id, card.remaining_attempts, session);
    // Gọi hàm xử lý giao dịch chờ
    await session.commitTransaction();
    session.endSession();

    return res.json({
      message: "Giao dịch được tạo và đang chờ xử lý step.",
      status: txn.status,
      remaining_attempts: card.remaining_attempts,
      transaction: txn,
      card: {
        card_id: card.card_id,
        balance: card.balance,
      },
    });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    return res.status(400).json({ error: err.message });
  }
};
exports.getTransactionsByUserId = async (req, res) => {
  try {
    const { user_id } = req.params;

    if (!user_id) {
      return res.status(400).json({ error: "Thiếu user_id" });
    }

    const transactions = await UserTransaction.find({ user_id }).sort({
      createdAt: -1,
    });

    if (transactions.length === 0) {
      return res
        .status(404)
        .json({ message: "Không có giao dịch nào cho user này." });
    }

    return res.status(200).json({
      total: transactions.length,
      transactions,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
exports.getRefundLogByUserId = async (req, res) => {
  try {
    const { user_id } = req.params;

    if (!user_id) {
      return res.status(400).json({ error: "Thiếu user_id" });
    }

    const refundlogs = await RefundLog.find({ user_id }).sort({
      createdAt: -1,
    });

    if (refundlogs.length === 0) {
      return res
        .status(404)
        .json({ message: "Không có giao dịch nào cho user này." });
    }

    return res.status(200).json({
      total: refundlogs.length,
      refundlogs,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
