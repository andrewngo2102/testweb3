const SaveUserVocabulary = require("../models/SaveUserVocabulary");
const UserLogin = require("../models/UserLogin");
const mongoose = require("mongoose");

// 2. Tạo mới hoặc cập nhật từ vựng người dùng
// exports.saveOrUpdateVocabulary = async (req, res) => {
//   try {
//     const { userID, word, family_word = [], synonyms = [], antonyms = [] } = req.body;

//     if (!userID || !word) {
//       return res.status(400).json({ message: 'userID and word are required' });
//     }

//     const updatedData = await SaveUserVocabulary.findOneAndUpdate(
//       { userID },
//       {
//         $set: {
//           word,
//           family_word,
//           synonyms,
//           antonyms,
//           updatedAt: new Date()
//         },
//         $setOnInsert: { createdAt: new Date() }
//       },
//       { upsert: true, new: true }
//     );

//     res.status(200).json({ message: 'Vocabulary saved/updated successfully', data: updatedData });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

exports.saveOrUpdateVocabulary = async (req, res) => {
  try {
    const {
      userID,
      word = [],
      family_word = [],
      synonyms = [],
      antonyms = [],
    } = req.body;

    // Kiểm tra các trường bắt buộc
    if (!userID || !word.length) {
      return res
        .status(400)
        .json({ message: "userID and at least one word are required" });
    }

    // Tìm bản ghi cho userID
    let userVocab = await SaveUserVocabulary.findOne({ userID });

    if (userVocab) {
      // Kiểm tra và thêm các từ mới vào mảng word
      const existingWords = userVocab.word.map((item) => item.word);
      const newWords = word.filter(
        (item) => !existingWords.includes(item.word)
      );

      if (newWords.length === 0) {
        return res.status(400).json({
          message: "All provided words already exist in user vocabulary",
        });
      }

      userVocab.word.push(...newWords);

      // Thêm các mục mới vào family_word, synonyms, antonyms (tránh trùng lặp)
      if (family_word.length > 0) {
        const existingFamilyWords = userVocab.family_word.map(
          (item) => item.word
        );
        const newFamilyWords = family_word.filter(
          (item) => !existingFamilyWords.includes(item.word)
        );
        userVocab.family_word.push(...newFamilyWords);
      }

      if (synonyms.length > 0) {
        const existingSynonyms = userVocab.synonyms.map((item) => item.word);
        const newSynonyms = synonyms.filter(
          (item) => !existingSynonyms.includes(item.word)
        );
        userVocab.synonyms.push(...newSynonyms);
      }

      if (antonyms.length > 0) {
        const existingAntonyms = userVocab.antonyms.map((item) => item.word);
        const newAntonyms = antonyms.filter(
          (item) => !existingAntonyms.includes(item.word)
        );
        userVocab.antonyms.push(...newAntonyms);
      }

      // Lưu bản ghi
      await userVocab.save();

      return res.status(200).json({
        message: "Words added to vocabulary successfully",
        data: userVocab,
      });
    } else {
      // Nếu không tìm thấy bản ghi, tạo mới
      userVocab = await SaveUserVocabulary.create({
        userID,
        word,
        family_word,
        synonyms,
        antonyms,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      return res.status(201).json({
        message: "Vocabulary created and words added successfully",
        data: userVocab,
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 3. Lấy danh sách từ vựng của user
exports.getUserVocab = async (req, res) => {
  try {
    const { userID } = req.params;

    if (!userID) {
      return res.status(400).json({ message: "Missing userID" });
    }

    const userVocab = await SaveUserVocabulary.findOne({ userID });

    if (!userVocab) {
      return res
        .status(404)
        .json({ message: "No vocabulary found for this user" });
    }

    res.status(200).json({ data: userVocab });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 4. Cập nhật từ vựng (theo _id)
exports.editVocabulary = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const updatedVocab = await SaveUserVocabulary.findByIdAndUpdate(
      id,
      { ...updates, updatedAt: new Date() },
      { new: true }
    );

    if (!updatedVocab) {
      return res.status(404).json({ message: "Vocabulary not found" });
    }

    res
      .status(200)
      .json({ message: "Vocabulary updated successfully", data: updatedVocab });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 5. Xóa từ vựng (theo _id)
exports.deleteVocabulary = async (req, res) => {
  try {
    const { userID, word } = req.body;

    // Kiểm tra các trường bắt buộc
    if (!userID || !word) {
      return res.status(400).json({ message: "userID and word are required" });
    }

    // Tìm bản ghi cho userID
    const userVocab = await SaveUserVocabulary.findOne({ userID });

    if (!userVocab) {
      return res
        .status(404)
        .json({ message: "Vocabulary not found for this user" });
    }

    // Kiểm tra xem word có phải là mảng không
    if (!Array.isArray(userVocab.word)) {
      return res
        .status(500)
        .json({ message: "Invalid data: word field is not an array" });
    }

    // Tìm index của từ trong mảng word
    const wordIndex = userVocab.word.findIndex((item) => item.word === word);

    if (wordIndex === -1) {
      return res
        .status(404)
        .json({ message: "Word not found in user vocabulary" });
    }

    // Xóa phần tử tại index trong mảng word
    userVocab.word.splice(wordIndex, 1);

    // Xóa phần tử tại cùng index trong các mảng khác (nếu tồn tại)
    if (
      Array.isArray(userVocab.family_word) &&
      userVocab.family_word.length > wordIndex
    ) {
      userVocab.family_word.splice(wordIndex, 1);
    }
    if (
      Array.isArray(userVocab.synonyms) &&
      userVocab.synonyms.length > wordIndex
    ) {
      userVocab.synonyms.splice(wordIndex, 1);
    }
    if (
      Array.isArray(userVocab.antonyms) &&
      userVocab.antonyms.length > wordIndex
    ) {
      userVocab.antonyms.splice(wordIndex, 1);
    }

    // Lưu bản ghi đã cập nhật
    await userVocab.save();

    res
      .status(200)
      .json({
        message: "Word and related items deleted successfully",
        data: userVocab,
      });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
