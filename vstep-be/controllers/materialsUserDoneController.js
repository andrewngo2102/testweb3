// controllers/materialsUserDone.controller.js
const mongoose = require("mongoose");
const MaterialsUserDone = require("../models/MaterialsUserDone");
const Card = require("../models/Card");
// const UserPracticeResult = require("../models/userPracticeResult.model");
const Material = require("../models/PracticeMaterial");
const fs = require("fs");
exports.submitMaterial = async (req, res) => {
  const user_id = req.headers["x-user-id"];
  if (!user_id) {
    return res.status(400).json({ message: "Missing X-User-ID in header" });
  }
  const {
    material_id,
    section: rawSection,
    skill,
    answers,
    user_answers,
  } = req.body;
  const section = rawSection || skill;
  const finalAnswers = answers || user_answers;
  const { file: audioFile } = req;
  if (!user_id)
    return res
      .status(400)
      .json({ message: "Thiếu user_id (header X-User-ID)" });
  if (!material_id)
    return res.status(400).json({ message: "Thiếu material_id" });
  if (!section)
    return res.status(400).json({ message: "Thiếu section hoặc skill" });
  if (!finalAnswers && !req.file && !req.files)
    return res.status(400).json({ message: "Thiếu answers hoặc audio file" });

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 1. Kiểm tra quota
    const card = await Card.findOne({ user_id }).session(session);
    if (!card || card.remaining_attempts <= 0) {
      await session.abortTransaction();
      return res
        .status(402)
        .json({ message: "Hết lượt làm bài, vui lòng mua thêm." });
    }

    // 2. Lấy thông tin material để biết loại bài
    const material = await Material.findOne({ material_id }).lean();
    if (!material) {
      await session.abortTransaction();
      return res.status(404).json({ message: "Không tìm thấy bài luyện" });
    }

    let dataToSave = {};

    // 3. Nếu là speaking/audio => xử lý file audio

    if (section === "speaking") {
      if (!Array.isArray(answers)) {
        await session.abortTransaction();
        return res
          .status(400)
          .json({ message: "Dữ liệu speaking phải là mảng" });
      }

      const filteredAnswers = answers
        .map((answer) => {
          const { question_id, prompt, user_audio } = answer;

          if (!question_id || typeof question_id !== "string") {
            return null;
          }

          if (
            !user_audio ||
            typeof user_audio !== "string" ||
            !user_audio.startsWith("data:audio/")
          ) {
            return null;
          }

          if (!prompt || typeof prompt !== "string") {
            return null; // ❌ thiếu prompt → loại
          }

          return {
            question_id,
            prompt,
            user_audio,
          };
        })
        .filter(Boolean);

      if (filteredAnswers.length === 0) {
        await session.abortTransaction();
        return res.status(400).json({
          message: "Không có câu trả lời speaking hợp lệ",
        });
      }

      dataToSave = { speaking: filteredAnswers };
    } else if (section === "writing") {
      if (!Array.isArray(answers)) {
        await session.abortTransaction();
        return res
          .status(400)
          .json({ message: "Dữ liệu writing phải là mảng" });
      }

      // const invalid = answers.some((ans) => !ans.prompt || !ans.user_answer);
      const invalid = answers.some((ans) => typeof ans.prompt !== "string");
      if (invalid) {
        await session.abortTransaction();
        return res
          .status(400)
          .json({ message: "Thiếu prompt hoặc user_answer" });
      }

      dataToSave = {
        writing: answers,
      };
    } else if (["reading", "listening"].includes(section)) {
      const groupedByPart = {};

      finalAnswers.forEach((ans) => {
        const part = ans.part || 1;

        // Kiểm tra nếu user_answer không tồn tại hoặc là chuỗi rỗng
        if (
          !ans.user_answer ||
          typeof ans.user_answer !== "string" ||
          ans.user_answer.trim() === ""
        ) {
          // console.warn(
          //   `⚠️ Câu hỏi ${ans.question_id} không có câu trả lời hợp lệ`
          // );
          return; // Bỏ qua câu hỏi này
        }

        if (!groupedByPart[part]) {
          groupedByPart[part] = [];
        }
        groupedByPart[part].push({
          question_id: ans.question_id,
          user_answer: ans.user_answer,
          user_answer_raw: ans.user_answer_raw,
        });
      });

      dataToSave[section] = Object.keys(groupedByPart).map((partStr) => ({
        part: parseInt(partStr, 10),
        questions: groupedByPart[partStr],
      }));
    }

    // console.log(dataToSave);

    // 4. Lưu bài làm
    const doneDoc = await MaterialsUserDone.create(
      [
        {
          user_id,
          material_id,
          section,
          part: material.part || 1, // hoặc truyền từ client
          submission_time: new Date(),
          data: dataToSave,
          is_completed: true,
          remaining_attempts: card.remaining_attempts - 1,
          material_count: card.material_count ?? 1, // hoặc tính số bài trong ngày
          last_reset_time: card.last_reset_time ?? new Date(), // lấy từ card
        },
      ],
      { session }
    );

    // 5. Trừ lượt
    const updatedCard = await Card.findOneAndUpdate(
      { user_id, remaining_attempts: { $gt: 0 } }, // Kiểm tra vẫn còn lượt
      { $inc: { remaining_attempts: -1 } },
      { new: true, session }
    );
    if (!updatedCard) {
      return res
        .status(400)
        .json({ message: "Không còn lượt làm bài hoặc user không tồn tại" });
    }

    await session.commitTransaction();
    session.endSession();

    return res
      .status(201)
      .json({ message: "Nộp bài thành công", done: doneDoc[0] });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    console.error(err);
    return res.status(500).json({ message: "Lỗi server" });
  }
};

exports.getOne = async (req, res) => {
  const { id } = req.params;
  const doc = await MaterialsUserDone.findById(id);
  if (!doc) return res.status(404).json({ message: "Không tìm thấy" });
  res.json(doc);
};
