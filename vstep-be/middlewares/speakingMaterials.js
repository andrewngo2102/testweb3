// middlewares/upload.js
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Tạo folder lưu audio
const uploadDir = "uploads/audio";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Cấu hình multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const audioFilter = (req, file, cb) => {
  const allowedTypes = ["audio/mpeg", "audio/wav", "audio/mp3"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only audio files are allowed!"), false);
  }
};

const baseMulter = multer({
  storage,
  fileFilter: audioFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // giới hạn 10MB
});

// Middleware dùng chung: chỉ upload nếu là speaking
const upload = (req, res, next) => {
  // Với POST form-data, req.body chưa được parse ngay, nên dùng multer để lấy field section
  baseMulter.any()(req, res, function (err) {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    // Parse field 'section' từ req.body sau khi multer.any()
    const section = req.body.section;

    // Nếu là speaking, lọc ra file audio
    if (section === "speaking") {
      req.files = req.files.filter((file) =>
        ["audio/mpeg", "audio/wav", "audio/mp3"].includes(file.mimetype)
      );
    } else {
      req.files = []; // Không xử lý file nếu không phải speaking
    }

    next();
  });
};

module.exports = upload;
