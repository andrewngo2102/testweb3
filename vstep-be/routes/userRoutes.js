const express = require("express");
const router = express.Router();
const { getUserById } = require("../controllers/userController");

// 🔍 Tìm user theo user_id
router.get("/users/:user_id", getUserById);

module.exports = router;
