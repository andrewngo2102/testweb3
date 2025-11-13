const RechargeCode = require("../models/RechargeCode");
const RechargeCodeArchive = require("../models/RechargeCodeArchive");
const Card = require("../models/Card");
// const { v4: uuidv4 } = require("uuid");

// Helper: tạo mã code ngẫu nhiên
function generateCode(length = 6) {
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < length; i++) {
    code += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return code;
}

// [POST] /recharge-codes
exports.createRechargeCode = async (req, res) => {
  try {
    const { amount } = req.body;
    const code = generateCode();
    const _id = `CODE_${Date.now()}`;

    const newCode = new RechargeCode({
      _id,
      code,
      amount,
      status: "active",
      created_at: new Date(),
    });

    await newCode.save();
    res.status(201).json(newCode);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// [POST] /recharge-codes/redeem
exports.redeemRechargeCode = async (req, res) => {
  try {
    const user_id = req.headers["x-user-id"];
    if (!user_id)
      return res.status(400).json({ message: "Missing X-User-ID in header" });

    const { code } = req.body;

    const rechargeCode = await RechargeCode.findOne({ code, status: "active" });

    if (!rechargeCode) {
      return res
        .status(404)
        .json({ error: "Mã không hợp lệ hoặc đã sử dụng." });
    }

    // Đánh dấu mã đã dùng
    rechargeCode.status = "used";
    rechargeCode.used_at = new Date();
    rechargeCode.user_id_used = user_id;

    await rechargeCode.save();

    // Cập nhật số dư tài khoản
    const card = await Card.findOne({ user_id });

    if (!card) {
      return res.status(404).json({ error: "Không tìm thấy thẻ người dùng." });
    }

    card.balance = (card.balance || 0) + rechargeCode.amount;
    await card.save();

    // Lưu mã vào bản lưu trữ
    await RechargeCodeArchive.create(rechargeCode.toObject());

    // Xóa mã đã dùng khỏi bảng chính
    await RechargeCode.deleteOne({ _id: rechargeCode._id });

    res.status(200).json({
      message: "Nạp tiền thành công.",
      updated_balance: card.balance,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// [GET] /recharge-codes
exports.getAllRechargeCodes = async (req, res) => {
  try {
    const codes = await RechargeCode.find().sort({ created_at: -1 });
    res.json(codes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
