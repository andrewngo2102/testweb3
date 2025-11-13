const mongoose = require("mongoose");
const crypto = require("crypto");
const PracticeMaterial = require("../models/PracticeMaterial");
const UserTest = mongoose.connection.collection("usertests");
const Card = require("../models/Card");

const practiceMaterialController = {
  async submitPracticeMaterial(req, res) {
    try {
      const userId = req.headers["x-user-id"];
      if (!userId) {
        return res.status(400).json({ message: "Missing X-User-ID in header" });
      }

      const materialData = req.body;
      if (!materialData) {
        return res
          .status(400)
          .json({ message: "Missing material data in body" });
      }

      // Nếu client tick đồng ý điều khoản (acceptedTerms === true)
      // thì lấy chữ ký của user theo userId và gán vào materialData.signature
      if (materialData.acceptedTerms === true) {
        const userCard = await Card.findOne({ user_id: userId });
        if (!userCard || !userCard.signature) {
          return res.status(400).json({ message: "User signature not found" });
        }
        materialData.signature = userCard.signature;
      }

      // Kiểm tra quyền post material
      const userTestData = await UserTest.findOne({ user_id: userId });
      if (!userTestData || userTestData.can_post_materials !== true) {
        return res
          .status(403)
          .json({ message: "User not allowed to post materials" });
      }

      // Kiểm tra chữ ký hợp lệ
      const verifiedSignature = await Card.findOne({
        signature: materialData.signature,
      });
      const isSignatureValid = !!verifiedSignature;

      // Kiểm tra trùng lặp về nội dung (level, listening, reading, writing, speaking)
      const duplicateMaterials = await PracticeMaterial.aggregate([
        {
          $match: {
            level: materialData.level,
            listening: materialData.listening,
            reading: materialData.reading,
            writing: materialData.writing,
            speaking: materialData.speaking,
            user_id: { $ne: userId },
          },
        },
        { $limit: 1 },
      ]);
      const isDuplicate = duplicateMaterials.length > 0;

      // Kiểm tra VSTEP
      const isVstepCompliant =
        Array.isArray(materialData.listening) &&
        materialData.listening.length === 3 &&
        Array.isArray(materialData.reading) &&
        materialData.reading.length === 4 &&
        Array.isArray(materialData.writing) &&
        materialData.writing.length === 2 &&
        Array.isArray(materialData.speaking) &&
        materialData.speaking.length === 3;

      // Sinh material_id nếu chưa có
      let material_id = materialData.material_id;
      if (!material_id) {
        const existingCount = await PracticeMaterial.countDocuments({
          user_id: userId,
        });
        material_id = `VSTEP${existingCount + 1}`;
      }

      // Xác định visibility
      let visibility = "pending";
      if (isDuplicate || !isSignatureValid || !isVstepCompliant) {
        visibility = "rejected";
      } else {
        visibility = "ready";
      }

      // Tạo review feedback nếu rejected
      let reviewFeedback = [];
      if (visibility === "rejected") {
        if (isDuplicate) reviewFeedback.push("Duplicate material.");
        if (!isSignatureValid) reviewFeedback.push("Invalid signature.");
        if (!isVstepCompliant)
          reviewFeedback.push("Not compliant with VSTEP structure.");
      }

      // Xử lý băm file audio nếu có upload
      if (req.files && req.files.listening_files) {
        materialData.listening = materialData.listening.map((item, idx) => {
          const file = req.files.listening_files[idx];
          if (file && file.buffer) {
            const hash = crypto
              .createHash("sha256")
              .update(file.buffer)
              .digest("hex");
            return { ...item, audio_file: hash };
          }
          return item;
        });
      }
      if (req.files && req.files.speaking_files) {
        materialData.speaking = materialData.speaking.map((item, idx) => {
          const file = req.files.speaking_files[idx];
          if (file && file.buffer) {
            const hash = crypto
              .createHash("sha256")
              .update(file.buffer)
              .digest("hex");
            return { ...item, audio_file: hash };
          }
          return item;
        });
      }

      // Lưu hoặc cập nhật theo material_id
      const filter = materialData._id
        ? { _id: mongoose.Types.ObjectId(materialData._id) }
        : { material_id };

      const practiceMaterial = await PracticeMaterial.findOneAndUpdate(
        filter,
        {
          ...materialData,
          user_id: userId,
          material_id,
          visibility,
          review_feedback: reviewFeedback,
          upload_date: materialData.upload_date || new Date(),
        },
        { upsert: true, returnDocument: "after" }
      );

      return res.status(200).json({
        message: "Practice material processed successfully.",
        data: practiceMaterial,
      });
    } catch (error) {
      console.error("Error submitting practice material:", error);
      return res
        .status(500)
        .json({ message: "Internal server error", error: error.message });
    }
  },

  //Hàm load tất cả tài liệu của user
  async loadPracticeMaterials(req, res) {
    try {
      // Lấy tất cả tài liệu không phân biệt user
      const materials = await PracticeMaterial.find({}).sort({
        upload_date: -1,
      });

      return res.status(200).json({
        message: "Loaded all practice materials successfully",
        data: materials,
      });
    } catch (error) {
      console.error("Error loading practice materials:", error);
      return res
        .status(500)
        .json({ message: "Internal server error", error: error.message });
    }
  },

  async loadPracticeMaterialForUser(req, res) {
    try {
      const userId = req.headers["x-user-id"];
      if (!userId) {
        return res.status(400).json({ message: "Missing X-User-ID in header" });
      }

      // Tìm bài test mới nhất và đã hoàn thành của user
      const latestTest = await mongoose
        .model("UserTest")
        .findOne({ user_id: userId, is_completed: true })
        .sort({ submission_time: -1 });

      if (!latestTest || !latestTest.new_level) {
        return res.status(404).json({
          message: "No completed test with level found for this user",
        });
      }

      const userLevel = latestTest.new_level;

      // Lấy tài liệu phù hợp với level của người dùng
      const materials = await PracticeMaterial.find({
        level: userLevel,
        visibility: "ready",
      }).sort({ upload_date: -1 });

      return res.status(200).json({
        message: `Loaded practice materials for level ${userLevel}`,
        data: materials,
      });
    } catch (error) {
      console.error("Error loading practice materials:", error);
      return res
        .status(500)
        .json({ message: "Internal server error", error: error.message });
    }
  },

  // Hàm load tài liệu theo material_id
  async loadPracticeMaterialById(req, res) {
    try {
      const materialId = req.params.material_id;
      if (!materialId) {
        return res
          .status(400)
          .json({ message: "Missing material_id parameter" });
      }

      const material = await PracticeMaterial.findOne({
        material_id: materialId,
      });
      if (!material) {
        return res.status(404).json({ message: "Practice material not found" });
      }

      return res.status(200).json({
        message: "Loaded practice material successfully",
        data: material,
      });
    } catch (error) {
      console.error("Error loading practice material by id:", error);
      return res
        .status(500)
        .json({ message: "Internal server error", error: error.message });
    }
  },
};

module.exports = practiceMaterialController;
