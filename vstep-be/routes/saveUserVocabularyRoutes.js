const express = require('express');
const router = express.Router();
const vocabularyController = require('../controllers/saveUserVocabularyController');

// // Kiểm tra user có thẻ
// router.post('/vocab/check-card', vocabularyController.checkUserCard);

// Lưu hoặc cập nhật từ vựng
router.post('/vocab/save', vocabularyController.saveOrUpdateVocabulary);

// Lấy danh sách từ vựng của user
router.get('/vocab/:userID', vocabularyController.getUserVocab);

// Cập nhật từ vựng theo id
router.put('/vocab/:id', vocabularyController.editVocabulary);

// Xóa từ vựng theo id
router.delete('/vocab/delete', vocabularyController.deleteVocabulary);

module.exports = router;
