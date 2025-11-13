const { ethers } = require("ethers");
const QRCode = require("qrcode");
const { v4: uuidv4 } = require("uuid");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
const Card = require("../models/Card");
const crypto = require("crypto");
const EC = require("elliptic").ec;
const ec = new EC("secp256k1");

dotenv.config();

// 📌 Hàm tạo ví Web3
const generateWallet = () => {
  const wallet = ethers.Wallet.createRandom();
  return {
    privateKey: wallet.privateKey, // 🔑 Không lưu vào DB
    publicKey: wallet.publicKey,
    address: wallet.address,
  };
};

// Hàm tạo chữ ký số sử dụng elliptic curve (secp256k1)
const generateSignature = (message, privateKey) => {
  if (!privateKey) {
    throw new Error("Private key is required to sign the message.");
  }

  // Tạo đối tượng elliptic curve (secp256k1)
  const key = ec.keyFromPrivate(privateKey, "hex");

  // Ký dữ liệu với private key
  const signature = key.sign(message);

  // Trả về chữ ký dưới dạng DER (hex)
  return signature.toDER("hex");
};

// 📌 Hàm tạo JWT Token riêng cho từng card
const generateToken = (user_id, card_id) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("Missing JWT_SECRET in environment variables");
  }
  return jwt.sign({ user_id, card_id }, process.env.JWT_SECRET, {
    expiresIn: "7d", // 🔒 Token hết hạn sau 7 ngày
  });
};
// Hàm mã hóa studentID
const hashStudentID = (studentID) => {
  return crypto.createHash("sha256").update(studentID).digest("hex");
};

// 📌 API tạo thẻ cứng
exports.createCard = async (req, res) => {
  try {
    const { user_id, studentID } = req.body;
    if (!user_id || !studentID) {
      return res
        .status(400)
        .json({ error: "user_id and studentID are required" });
    }

    // 🔍 Kiểm tra user đã có thẻ chưa
    const existingCard = await Card.findOne({ user_id });
    if (existingCard) {
      return res.status(400).json({ error: "User already has a card" });
    }

    // Mã hóa studentID
    const hashed_studentID = hashStudentID(studentID);

    // 🔹 Tạo card_id từ UUID
    const card_id = uuidv4();

    // 🔹 Tạo ví Web3
    const { publicKey, privateKey } = generateWallet();

    // ✅ Tạo QR code (Dữ liệu sẽ bao gồm card_id, user_id, public_key, và created_at)
    const qrPayload = {
      card_id,
      user_id,
      public_key: publicKey,
      created_at: new Date(),
    };

    // ✅ Tạo chữ ký số từ privateKey + QR code dữ liệu (Tạo signature)
    const signature = generateSignature(JSON.stringify(qrPayload), privateKey);

    // Thêm chữ ký vào payload để chuẩn bị tạo QR code
    qrPayload.signature = signature;

    // ✅ Tạo QR code (sử dụng payload đã có chữ ký)
    const qr_code = await QRCode.toDataURL(JSON.stringify(qrPayload));

    // 🔹 Tạo JWT Token
    const token = generateToken(user_id, card_id);

    const cardData = {
      card_id,
      user_id,
      public_key: publicKey,
      hashed_studentID,
      signature, // Include signature here
      status: "active",
      token,
      device_id: null,
      qr_code,
      created_at: new Date(),
    };

    // 📌 Lưu thẻ vào database
    const newCard = new Card(cardData);
    await newCard.save();
    await syncUserToLeaderboard(user_id);

    // Trả lại thông tin thẻ, bao gồm signature và token
    res.status(201).json({
      message: "Card created successfully",
      card: newCard,
      token,
      signature, // Include signature here
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.getAllCards = async (req, res) => {
  try {
    const cards = await Card.find();
    res.json(cards);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCardById = async (req, res) => {
  try {
    const card = await Card.findOne({ card_id: req.params.card_id });
    if (!card) return res.status(404).json({ message: "Card not found" });
    res.json(card);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateCard = async (req, res) => {
  try {
    const updatedCard = await Card.findOneAndUpdate(
      { card_id: req.params.card_id },
      req.body,
      { new: true }
    );
    if (!updatedCard)
      return res.status(404).json({ message: "Card not found" });
    res.json(updatedCard);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteCard = async (req, res) => {
  try {
    const deletedCard = await Card.findOneAndDelete({
      card_id: req.params.card_id,
    });
    if (!deletedCard)
      return res.status(404).json({ message: "Card not found" });
    res.json({ message: "Card deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.updateUserOTP = async (req, res) => {
  try {
    const { user_id, user_OTP } = req.body;

    if (!user_id || !user_OTP || !/^[0-9]{6}$/.test(user_OTP)) {
      return res
        .status(400)
        .json({ error: "Valid user_id and 6-digit OTP are required" });
    }

    const updatedCard = await Card.findOneAndUpdate(
      { user_id, $or: [{ user_OTP: null }, { user_OTP: { $exists: false } }] },
      { user_OTP: user_OTP },
      { new: true }
    );

    if (!updatedCard) {
      return res.status(404).json({
        message:
          "Card not found or OTP already exists. Cannot overwrite existing OTP.",
      });
    }

    res.json({
      message: "OTP added successfully",
      card: updatedCard,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
const syncUserToLeaderboard = async (user_id) => {
  try {
    await Card.aggregate([
      // 1. Lookup vào collection_leaderboard để kiểm tra xem user_id đã có entry hay chưa
      {
        $match: { user_id: user_id },
      },
      {
        $lookup: {
          from: "collection_leaderboard",
          localField: "user_id",
          foreignField: "user_id",
          as: "leaderboard_entry",
        },
      },
      // 2. Chỉ giữ những document mà leaderboard_entry là mảng rỗng (chưa có entry trong bảng xếp hạng)
      {
        $match: {
          leaderboard_entry: {
            $size: 0,
          },
        },
      },
      // 3. Project ra document mới với các trường mặc định
      {
        $project: {
          _id: 0,
          user_id: 1,
          leaderboard_score: {
            $const: null,
          },
          rank: {
            $const: null,
          },
          current_streak: {
            $const: null,
          },
          longest_streak: {
            $const: null,
          },
          last_rank: {
            $const: null,
          },
          top10_history: {
            entered_top10_at: {
              $const: null,
            },
            time_in_top10: {
              $const: 0,
            },
          },
          last_reset_time: {
            $const: null,
          },
        },
      },
      // 4. Merge vào collection_leaderboard:
      //    - nếu user_id đã tồn tại, giữ lại document cũ (keepExisting)
      //    - nếu chưa tồn tại, insert document mới
      {
        $merge: {
          into: "collection_leaderboard",
          on: "user_id",
          whenMatched: "keepExisting",
          whenNotMatched: "insert",
        },
      },
    ]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
exports.syncUserToLeaderboard = syncUserToLeaderboard;
// 📌 GET /api/cards/user/:user_id
exports.getUserCardData = async (req, res) => {
  try {
    const { user_id } = req.params;

    if (!user_id) {
      return res.status(400).json({ error: "user_id is required" });
    }

    const card = await Card.findOne({ user_id });

    if (!card) {
      return res.status(404).json({ message: "No card found for this user" });
    }

    res.json(card);
  } catch (err) {
    console.error("Error fetching card by user_id:", err);
    res.status(500).json({ error: err.message });
  }
};
