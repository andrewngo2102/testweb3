const multer = require("multer");

// Lưu trữ file trong RAM
const storage = multer.memoryStorage();
const upload = multer({ storage });

module.exports = upload;
