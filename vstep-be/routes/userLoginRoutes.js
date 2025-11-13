const express = require("express");
const router = express.Router();

const upload = require("../middlewares/uploadMiddleware");
const { authenticateToken } = require("../middlewares/authMiddleware");
const {
  loginUser,
  logoutUser,

  checkTokenLogin,
} = require("../controllers/userLoginController");

// POST /login - Đăng nhập với QR code
router.post("/login", upload.single("qr_image"), loginUser);

// POST /logout - Đăng xuất sau khi xác thực token
router.post("/logout", authenticateToken, logoutUser);
router.get("/check", checkTokenLogin);

module.exports = router;
