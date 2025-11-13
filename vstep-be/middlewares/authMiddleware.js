const jwt = require("jsonwebtoken");
const UserLogin = require("../models/UserLogin");
const User = require("../models/User"); // Đảm bảo đã import mô hình User
require("dotenv").config();

const SECRET_KEY = process.env.JWT_SECRET;

// Hàm tạo token mới
const generateNewToken = (payload) => {
  return jwt.sign(payload, SECRET_KEY, { expiresIn: "7d" });
};

exports.authenticateToken = async (req, res, next) => {
  const token = req.header("Authorization")?.split(" ")[1];

  if (!token) {
    return res
      .status(401)
      .json({ message: "Access denied. No token provided." });
  }

  try {
    // Giải mã token để lấy thông tin người dùng
    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded;

    // Kiểm tra nếu user_id tồn tại trong session
    const userSession = await UserLogin.findOne({ user_id: decoded.user_id });

    if (!userSession) {
      return res
        .status(401)
        .json({ message: "Session expired, please login again." });
    }

    // Kiểm tra token có hợp lệ không
    const validToken = userSession.tokens_login === token;
    if (!validToken) {
      return res.status(401).json({ message: "Invalid token." });
    }

    // ✅ Check thời gian hết hạn
    const tokenExpTime = new Date(decoded.exp * 1000); // từ giây -> ms
    const now = new Date();
    const oneDay = 24 * 60 * 60 * 1000;

    // Nếu token sắp hết hạn thì tạo mới và gửi về client
    if (tokenExpTime - now < oneDay) {
      const newToken = generateNewToken({
        user_id: decoded.user_id, // Chỉ cần user_id
      });

      userSession.tokens_login = newToken;
      await userSession.save();

      res.setHeader("x-refresh-token", newToken); // Gửi token mới cho client
    }

    next();
  } catch (err) {
    console.error("Error in authenticateToken:", err);
    return res.status(403).json({ message: "Invalid or expired token." });
  }
};
