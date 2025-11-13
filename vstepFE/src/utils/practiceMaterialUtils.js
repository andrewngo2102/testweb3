export const isValidAudioUrl = (url) => {
  if (!url) return false;
  const urlPattern = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
  if (urlPattern.test(url)) return true;
  const base64Pattern = /^[A-Za-z0-9+/=]+$/;
  return base64Pattern.test(url) && url.length > 100;
};

export const validateParts = (
  listeningParts,
  readingParts,
  writingTasks,
  speakingTasks
) => {
  const errors = [];
  const MAX_LISTENING_PARTS = 3;
  const MAX_READING_PARTS = 4;
  const MAX_WRITING_PARTS = 2;
  const MAX_SPEAKING_PARTS = 3;

  console.log("Validating parts count:");
  console.log("Listening parts:", listeningParts.length);
  console.log("Reading parts:", readingParts.length);
  console.log("Writing tasks:", writingTasks.length);
  console.log("Speaking tasks:", speakingTasks.length);

  if (listeningParts.length !== MAX_LISTENING_PARTS) {
    errors.push(
      `Listening phải có đúng ${MAX_LISTENING_PARTS} phần. Hiện tại: ${listeningParts.length} phần.`
    );
  }
  if (readingParts.length !== MAX_READING_PARTS) {
    errors.push(
      `Reading phải có đúng ${MAX_READING_PARTS} phần. Hiện tại: ${readingParts.length} phần.`
    );
  }
  if (writingTasks.length !== MAX_WRITING_PARTS) {
    errors.push(
      `Writing phải có đúng ${MAX_WRITING_PARTS} phần. Hiện tại: ${writingTasks.length} phần.`
    );
  }
  if (speakingTasks.length !== MAX_SPEAKING_PARTS) {
    errors.push(
      `Speaking phải có đúng ${MAX_SPEAKING_PARTS} phần. Hiện tại: ${speakingTasks.length} phần.`
    );
  }

  if (errors.length === 0) return null;
  if (errors.length === 1) return errors[0];
  return "Một hoặc nhiều phần không có đủ số lượng yêu cầu.";
};

export const validateData = (
  listeningParts,
  readingParts,
  writingTasks,
  speakingTasks
) => {
  const errors = [];

  // Validate Listening
  console.log("Validating Listening parts...");
  listeningParts.forEach((part, index) => {
    console.log(`Checking Listening Part ${index + 1}:`, part);

    if (!part.audio_file || !isValidAudioUrl(part.audio_file.trim())) {
      errors.push(
        `Phần Listening ${
          index + 1
        }: Cần có URL âm thanh hoặc file âm thanh hợp lệ.`
      );
    }
    if (!part.questions || part.questions.length === 0) {
      errors.push(`Phần Listening ${index + 1}: Cần có ít nhất một câu hỏi.`);
    }
    if (part.questions?.length > 15) {
      errors.push(`Phần Listening ${index + 1}: Tối đa 15 câu hỏi.`);
    }
    part.questions?.forEach((question, qIndex) => {
      console.log(
        `Checking Question ${qIndex + 1} in Listening Part ${index + 1}:`,
        question
      );

      if (!question.question_text?.trim()) {
        errors.push(
          `Phần Listening ${index + 1}, Câu hỏi ${
            qIndex + 1
          }: Cần có nội dung câu hỏi.`
        );
      }
      if (!question.correct_answer?.trim()) {
        errors.push(
          `Phần Listening ${index + 1}, Câu hỏi ${
            qIndex + 1
          }: Cần chọn đáp án đúng.`
        );
      }
      if (
        !question.options ||
        question.options.length < 3 ||
        question.options.length > 5
      ) {
        errors.push(
          `Phần Listening ${index + 1}, Câu hỏi ${
            qIndex + 1
          }: Cần có 3-5 lựa chọn.`
        );
      }
      if (question.options?.some((opt) => !opt?.trim())) {
        errors.push(
          `Phần Listening ${index + 1}, Câu hỏi ${
            qIndex + 1
          }: Tất cả lựa chọn phải được điền.`
        );
      }
    });
  });

  // Validate Reading
  console.log("Validating Reading parts...");
  readingParts.forEach((part, index) => {
    console.log(`Checking Reading Part ${index + 1}:`, part);

    if (!part.passage_id?.trim()) {
      errors.push(`Phần Reading ${index + 1}: Cần có ID đoạn văn.`);
    }
    if (!part.text?.trim()) {
      errors.push(`Phần Reading ${index + 1}: Cần có nội dung đoạn văn.`);
    }
    if (!part.questions || part.questions.length === 0) {
      errors.push(`Phần Reading ${index + 1}: Cần có ít nhất một câu hỏi.`);
    }
    if (part.questions?.length > 15) {
      errors.push(`Phần Reading ${index + 1}: Tối đa 15 câu hỏi.`);
    }
    part.questions?.forEach((question, qIndex) => {
      console.log(
        `Checking Question ${qIndex + 1} in Reading Part ${index + 1}:`,
        question
      );

      if (!question.question_text?.trim()) {
        errors.push(
          `Phần Reading ${index + 1}, Câu hỏi ${
            qIndex + 1
          }: Cần có nội dung câu hỏi.`
        );
      }
      if (!question.correct_answer?.trim()) {
        errors.push(
          `Phần Reading ${index + 1}, Câu hỏi ${
            qIndex + 1
          }: Cần chọn đáp án đúng.`
        );
      }
      if (
        !question.options ||
        question.options.length < 3 ||
        question.options.length > 5
      ) {
        errors.push(
          `Phần Reading ${index + 1}, Câu hỏi ${
            qIndex + 1
          }: Cần có 3-5 lựa chọn.`
        );
      }
      if (question.options?.some((opt) => !opt?.trim())) {
        errors.push(
          `Phần Reading ${index + 1}, Câu hỏi ${
            qIndex + 1
          }: Tất cả lựa chọn phải được điền.`
        );
      }
    });
  });

  // Validate Writing
  console.log("Validating Writing tasks...");
  writingTasks.forEach((task, index) => {
    console.log(`Checking Writing Task ${index + 1}:`, task);

    if (!task.prompt?.trim()) {
      errors.push(`Phần Writing ${index + 1}: Cần có đề bài.`);
    }
    if (!task.sample_answer?.trim()) {
      errors.push(`Phần Writing ${index + 1}: Cần có bài mẫu.`);
    }
  });

  // Validate Speaking
  console.log("Validating Speaking tasks...");
  speakingTasks.forEach((task, index) => {
    console.log(`Checking Speaking Task ${index + 1}:`, task);

    if (!task.prompt?.trim()) {
      errors.push(`Phần Speaking ${index + 1}: Cần có đề bài.`);
    }
    if (!task.sample_answer?.trim()) {
      errors.push(`Phần Speaking ${index + 1}: Cần có bài mẫu.`);
    }
  });

  console.log("Validation errors:", errors);

  if (errors.length === 0) return null;
  if (errors.length === 1) return errors[0];
  return "Vui lòng điền đầy đủ tất cả các trường bắt buộc.";
};

export const cleanData = (data) => {
  return {
    user_id: data.userID,
    title: data.title?.trim() || "",
    description: data.description?.trim() || "",
    level: data.level?.trim() || "",
    listening: data.listening.map((part, index) => ({
      part: index + 1,
      audio_file: part.audio_file?.trim() || "",
      questions:
        part.questions
          ?.filter((q) => q.question_text?.trim() && q.correct_answer?.trim())
          ?.map((q, qIndex) => ({
            question_id: `q${index + 1}_${qIndex + 1}`,
            question_text: q.question_text?.trim() || "",
            correct_answer: q.correct_answer?.trim() || "",
            options:
              q.options
                ?.filter((opt) => opt?.trim())
                .map((opt) => opt.trim()) || [],
          })) || [],
    })),
    reading: data.reading.map((part, index) => ({
      part: index + 1,
      passage_id:
        part.passage_id?.trim() || `passage_${data.userID}_${index + 1}`,
      text: part.text?.trim() || "",
      questions:
        part.questions
          ?.filter((q) => q.question_text?.trim() && q.correct_answer?.trim())
          ?.map((q, qIndex) => ({
            question_id: `q${index + 1}_${qIndex + 1}`,
            question_text: q.question_text?.trim() || "",
            correct_answer: q.correct_answer?.trim() || "",
            options:
              q.options
                ?.filter((opt) => opt?.trim())
                .map((opt) => opt.trim()) || [],
          })) || [],
    })),
    writing: data.writing.map((task, index) => ({
      part: index + 1,
      prompt: task.prompt?.trim() || "",
      sample_answer: task.sample_answer?.trim() || "",
    })),
    speaking: data.speaking.map((task, index) => ({
      part: index + 1,
      prompt: task.prompt?.trim() || "",
      sample_answer: task.sample_answer?.trim() || "",
    })),
  };
};
