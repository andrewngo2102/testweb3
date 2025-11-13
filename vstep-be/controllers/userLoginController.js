const UserLogin = require("../models/UserLogin");
const Card = require("../models/Card");
const jwt = require("jsonwebtoken");
const { decodeQRCode } = require("../utils/qrUtils");
require("dotenv").config();

const SECRET_KEY = process.env.JWT_SECRET;

const manageLoginLogs = async (card_id) => {
  const userLoginRecord = await UserLogin.findOne({ card_id });
  if (userLoginRecord && userLoginRecord.login_logs.length >= 50) {
    await UserLogin.updateOne(
      { card_id },
      {
        $pop: { login_logs: 2 },
      }
    );
  }
};

const loginUser = async (req, res) => {
  try {
    const { card_id, user_id, signature } = req.body;

    // Kiểm tra các trường yêu cầu
    if (!card_id || !user_id || !signature) {
      return res.status(400).json({ message: "Thiếu thông tin yêu cầu" });
    }

    const existingUser = await Card.findOne({
      card_id,
      user_id,
      signature,
      status: "active",
    });

    // Nếu không tìm thấy người dùng hợp lệ
    if (!existingUser) {
      return res.status(404).json({
        message: "Người dùng không tồn tại hoặc thông tin không hợp lệ.",
      });
    }

    // Lấy token từ cơ sở dữ liệu
    const token = existingUser.token;

    // Nếu token không tồn tại trong cơ sở dữ liệu
    if (!token) {
      console.log("Token không hợp lệ hoặc không tồn tại.");
      return res.status(404).json({
        message: "Token không hợp lệ hoặc không tồn tại.",
      });
    }

    return res.json({
      status: "success",
      message: "Thông tin hợp lệ, chuyển hướng đến trang test.",
      token, // Trả về token
      user_id: existingUser.user_id, // Trả về user_id
    });
  } catch (error) {
    console.error("Error during verify login:", error);
    res.status(500).json({ message: "Lỗi server trong quá trình xác thực." });
  }
};

// Đăng xuất người dùng
const logoutUser = async (req, res) => {
  try {
    const { card_id } = req.user;

    const userLoginRecord = await UserLogin.findOne({ card_id });

    if (!userLoginRecord || !userLoginRecord.tokens_login) {
      return res.status(400).json({ message: "User is not logged in." });
    }
    await manageLoginLogs(card_id);
    await UserLogin.updateOne(
      { card_id },
      {
        $set: { tokens_login: null },
        $push: {
          login_logs: { action: "logout", timestamp: new Date().toISOString() },
        },
      }
    );

    console.log(`User ${card_id} logged out successfully.`);

    res.json({ message: "Logout successful." });
  } catch (error) {
    console.error("Error during logout:", error);
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
};

const checkTokenLogin = async (req, res) => {
  try {
    const authHeader = req.headers["authorization"];
    console.log("Received headers:", req.headers); // Kiểm tra tất cả các headers

    if (!authHeader) {
      return res
        .status(400)
        .json({ message: "No authorization header provided" });
    }

    const tokens_login = authHeader.split(" ")[1];
    console.log("Received token:", tokens_login); // Kiểm tra token nhận được từ header

    if (!tokens_login) {
      return res.status(400).json({ message: "No token provided" });
    }

    const tokenParts = token.split(".");
    if (tokenParts.length !== 3) {
      return res.status(400).json({ message: "Invalid token format" });
    }

    const userLoginRecord = await UserLogin.findOne({ tokens_login: token });
    console.log("Received userLoginRecord:", userLoginRecord); // Log kết quả tìm kiếm

    if (!userLoginRecord) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      message: "User is logged in",
      user: {
        card_id: userLoginRecord.card_id,
        user_id: userLoginRecord.user_id,
        tokens_login: userLoginRecord.tokens_login,
      },
    });
  } catch (error) {
    console.error("Error during token check:", error);
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
};

// 🟢 Đảm bảo export đúng cách
module.exports = { loginUser, logoutUser, checkTokenLogin };
