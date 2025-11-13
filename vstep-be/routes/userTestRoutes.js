// const express = require("express");
// const {
//   evaluateTest,
//   getPracticeMaterials,
//   handleTestUpload,
// } = require("../controllers/userTestController");

// const router = express.Router();

// // Đánh giá bài test
// router.post("/user-tests/evaluate", evaluateTest);

// // Lấy tài liệu luyện tập dựa trên trình độ
// router.get("/user-tests/practice-materials/:user_id", getPracticeMaterials);

// // Xử lý upload bài test của người dùng
// router.post("/user-tests/upload", handleTestUpload);

// module.exports = router;
const express = require("express");
const router = express.Router();
const UserTestController = require("../controllers/userTestController");

// Đảm bảo rằng đúng endpoint được sử dụng
router.post("/evaluateTest", (req, res) => {
  UserTestController.evaluateTest(req, res);
});

module.exports = router;
