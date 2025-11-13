import {
  createPracticeResultNotification,
  updatePracticeResult,
} from "./notificationService";

// Tạo thông báo khi nộp bài
const createPracticeNotification = async (materialId, userId, data) => {
  await createPracticeResultNotification(materialId, userId, data);
};

// Cập nhật thông báo kết quả bài tập
const updatePracticeNotification = async (materialId, userId, data) => {
  await updatePracticeResult(materialId, userId, data);
};

const BASE_URL = process.env.REACT_APP_API_URL + "/api";

// Helper: Lấy token từ localStorage
const getTokenFromStorage = () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      console.error("Không tìm thấy token trong localStorage.");
      return null;
    }
    // console.log("Token lấy được:", token);
    return token;
  } catch (error) {
    console.error("Lỗi khi lấy token từ localStorage:", error);
    return null;
  }
};

// Kiểm tra phản hồi API
const checkResponse = async (response) => {
  try {
    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      const text = await response.text();
      // Thay vì throw error, chúng ta sẽ thử parse text như JSON nếu có thể
      try {
        return JSON.parse(text);
      } catch (e) {
        console.error("Could not parse response as JSON");
        throw new Error("Server response is not valid JSON");
      }
    }
    return response.json();
  } catch (error) {
    console.error("Error processing response:", error);
    throw error;
  }
};

// Retry fetch với delay
const fetchWithRetry = async (url, options, retries = 3, delay = 1000) => {
  for (let i = 0; i < retries; i++) {
    try {
      // console.log(`Gửi yêu cầu đến ${url}, lần thử ${i + 1}/${retries}`);
      const response = await fetch(url, options);
      return response;
    } catch (error) {
      if (i === retries - 1) {
        console.error(
          `Lỗi khi gửi yêu cầu đến ${url} sau ${retries} lần thử:`,
          error
        );
        throw error;
      }
      console.log(`Thử lại (${i + 1}/${retries}) sau ${delay}ms...`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
};

// Lấy danh sách bài luyện tập
const getPracticeMaterials = async (userId, skill) => {
  try {
    const token = getTokenFromStorage();
    if (!token) throw new Error("Vui lòng đăng nhập để tải danh sách bài tập.");

    const url = `${BASE_URL}/practice-materials/load-for-user`;
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      "X-User-ID": userId,
    };

    const response = await fetchWithRetry(url, { method: "GET", headers });
    if (!response.ok) {
      const errorData = await checkResponse(response);
      throw new Error(errorData.message || "Không thể tải danh sách bài tập.");
    }
    const data = await checkResponse(response);
    return data.data || [];
  } catch (error) {
    console.error("Lỗi khi lấy danh sách bài tập:", error.message);
    throw new Error(error.message || "Lỗi khi tải danh sách bài tập.");
  }
};

// Lấy chi tiết bài luyện tập
const getPracticeMaterialDetail = async (materialId) => {
  try {
    const token = getTokenFromStorage();
    if (!token) throw new Error("Vui lòng đăng nhập để tải chi tiết bài tập.");

    const url = `${BASE_URL}/practice-materials/${materialId}`;
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };

    const response = await fetchWithRetry(
      url,
      { method: "GET", headers },
      3,
      1000
    );
    if (!response.ok) {
      const errorData = await checkResponse(response);
      throw new Error(errorData.message || "Không thể tải chi tiết bài tập.");
    }
    const data = await checkResponse(response);
    return data;
  } catch (error) {
    console.error("Lỗi khi lấy chi tiết bài tập:", error.message);
    throw new Error(error.message || "Lỗi khi tải chi tiết bài tập.");
  }
};

// Nộp bài
const submitPractice = async (userId, materialId, userAnswers, skill) => {
  try {
    const token = getTokenFromStorage();
    if (!token) throw new Error("Vui lòng đăng nhập để nộp bài làm.");

    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      "x-user-id": userId,
    };

    console.log("Gửi yêu cầu submitPractice với:", {
      user_id: userId,
      material_id: materialId,
      section: skill,
      user_answers: userAnswers,
      skill,
    });
    const requestBody = {
      user_id: userId,
      material_id: materialId,
      section: skill,
      user_answers: userAnswers,
      skill,
    };
    console.log("[DEBUG] Body gửi đến material-user-done:", requestBody);

    const autoGradePromise = fetchWithRetry(
      `${BASE_URL}/practice-result/auto-grade`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({ ...requestBody, user_id: userId }),
      }
    );

    const materialDonePromise = fetchWithRetry(
      `${BASE_URL}/material-user-done`,
      {
        method: "POST",
        headers,
        body: JSON.stringify(requestBody),
      }
    );

    let autoGradeResponse, materialDoneResponse;
    try {
      [autoGradeResponse, materialDoneResponse] = await Promise.all([
        autoGradePromise,
        materialDonePromise,
      ]);
    } catch (error) {
      console.error("[submitPractice] Lỗi Promise.all:", error);
      if (materialDoneResponse)
        console.warn(
          "Tiếp tục xử lý material-user-done mặc dù auto-grade lỗi."
        );
      else throw error;
    }

    let autoGradeData = null;
    if (autoGradeResponse?.ok) {
      autoGradeData = await checkResponse(autoGradeResponse);
      console.log("[submitPractice] Phản hồi từ auto-grade:", autoGradeData);
    } else if (autoGradeResponse) {
      const errorData = await checkResponse(autoGradeResponse);
      console.warn(
        "[submitPractice] Lỗi auto-grade nhưng tiếp tục:",
        errorData
      );
    }

    if (!materialDoneResponse.ok) {
      const errorData = await checkResponse(materialDoneResponse);
      console.error("[submitPractice] Lỗi material-user-done:", errorData);
      throw new Error(
        errorData.message || "Không thể ghi nhận hoàn thành bài tập."
      );
    }

    const materialDoneData = await checkResponse(materialDoneResponse);
    console.log(
      "[submitPractice] Phản hồi từ material-user-done:",
      materialDoneData
    );

    if (skill === "listening" || skill === "reading") {
      await createPracticeNotification(materialId, userId, autoGradeData || {});
    }

    return { autoGradeData, materialDoneData };
  } catch (error) {
    console.error("[submitPractice] Lỗi:", error.message);
    throw new Error(error.message || "Lỗi khi nộp bài làm.");
  }
};
// const submitPractice = async (userId, materialId, userAnswers, skill) => {
//   try {
//     const token = getTokenFromStorage();
//     if (!token) throw new Error("Vui lòng đăng nhập để nộp bài làm.");

//     const isSpeaking = skill === "speaking";

//     let body;
//     let headers;

//     if (isSpeaking) {
//       body = new FormData();
//       body.append("user_id", userId);
//       body.append("material_id", materialId);
//       body.append("section", skill);
//       body.append("skill", skill);

//       const userAnswersArray = [];
//       let audioIndex = 0;

//       for (const answer of userAnswers) {
//         if (answer?.user_audio instanceof Blob) {
//           const filename = `part_${answer.part}.webm`;

//           body.append(`audio_part_${audioIndex}`, answer.user_audio, filename);

//           userAnswersArray.push({
//             part: answer.part,
//             prompt: answer.prompt || "",
//             audio_index: audioIndex,
//             user_audio: {}, // server expects empty object here
//           });

//           audioIndex++;
//         }
//       }

//       body.append("user_answers", JSON.stringify(userAnswersArray));

//       headers = {
//         Authorization: `Bearer ${token}`,
//         "x-user-id": userId,
//         // ❌ KHÔNG set Content-Type manually for FormData
//       };

//       console.log("[submitPractice] Gửi FormData:", [...body.entries()]);
//     } else {
//       // JSON cho các kỹ năng khác
//       body = JSON.stringify({
//         user_id: userId,
//         material_id: materialId,
//         section: skill,
//         user_answers: userAnswers,
//         skill,
//       });

//       headers = {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${token}`,
//         "x-user-id": userId,
//       };

//       console.log("[submitPractice] Gửi JSON:", body);
//     }

//     // Gửi song song hai request
//     const autoGradePromise = fetchWithRetry(
//       `${BASE_URL}/practice-result/auto-grade`,
//       {
//         method: "POST",
//         headers,
//         body: isSpeaking
//           ? body
//           : JSON.stringify({ ...JSON.parse(body), user_id: userId }),
//       }
//     );

//     const materialDonePromise = fetchWithRetry(
//       `${BASE_URL}/material-user-done`,
//       {
//         method: "POST",
//         headers,
//         body,
//       }
//     );

//     let autoGradeResponse, materialDoneResponse;
//     try {
//       [autoGradeResponse, materialDoneResponse] = await Promise.all([
//         autoGradePromise,
//         materialDonePromise,
//       ]);
//     } catch (error) {
//       console.error("[submitPractice] Lỗi Promise.all:", error);
//       if (materialDoneResponse)
//         console.warn(
//           "Tiếp tục xử lý material-user-done mặc dù auto-grade lỗi."
//         );
//       else throw error;
//     }

//     let autoGradeData = null;
//     if (autoGradeResponse?.ok) {
//       autoGradeData = await checkResponse(autoGradeResponse);
//       console.log("[submitPractice] Phản hồi từ auto-grade:", autoGradeData);
//     } else if (autoGradeResponse) {
//       const errorData = await checkResponse(autoGradeResponse);
//       console.warn(
//         "[submitPractice] Lỗi auto-grade nhưng tiếp tục:",
//         errorData
//       );
//     }

//     if (!materialDoneResponse.ok) {
//       const errorData = await checkResponse(materialDoneResponse);
//       console.error("[submitPractice] Lỗi material-user-done:", errorData);
//       throw new Error(
//         errorData.message || "Không thể ghi nhận hoàn thành bài tập."
//       );
//     }

//     const materialDoneData = await checkResponse(materialDoneResponse);
//     console.log(
//       "[submitPractice] Phản hồi từ material-user-done:",
//       materialDoneData
//     );

//     if (skill === "listening" || skill === "reading") {
//       await createPracticeNotification(materialId, userId, autoGradeData || {});
//     }

//     return { autoGradeData, materialDoneData };
//   } catch (error) {
//     console.error("[submitPractice] Lỗi:", error.message);
//     throw new Error(error.message || "Lỗi khi nộp bài làm.");
//   }
// };

// Tính tổng điểm
const calculateTotalScore = async (userId, materialId) => {
  try {
    const token = getTokenFromStorage();
    if (!token) throw new Error("Vui lòng đăng nhập để tính tổng điểm.");

    const response = await fetch(
      `${BASE_URL}/practice-result/calculate-total`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-User-ID": userId,
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ material_id: materialId }),
      }
    );

    if (!response.ok) {
      const errorData = await checkResponse(response);
      console.error("Phản hồi lỗi từ calculate-total:", errorData);
      throw new Error(errorData.message || "Không thể tính tổng điểm.");
    }

    const data = await checkResponse(response);
    console.log("Tính tổng điểm thành công:", data);
    await updatePracticeNotification(materialId, userId, data);
    return data;
  } catch (error) {
    console.error("Lỗi khi tính tổng điểm:", error.message);
    throw new Error(error.message || "Lỗi khi tính tổng điểm.");
  }
};

// Lấy thông tin lượt làm bài
const getUserAttempts = async (userId) => {
  try {
    const res = await fetch(`${BASE_URL}/cards/user/${userId}`);
    const data = await checkResponse(res);

    if (data.message === "Card not found") {
      // Trường hợp user chưa có card
      return {
        remaining_attempts: 0,
        last_reset_time: null,
        card_exists: false,
      };
    }

    return {
      remaining_attempts: data.remaining_attempts || 0,
      last_reset_time: data.last_reset_time || null,
      card_exists: true,
    };
  } catch (error) {
    console.error("❌ Lỗi khi lấy thông tin lượt làm bài:", error.message);
    throw error;
  }
};

// Tính điểm cho một kỹ năng
const calculateSkillScore = async (userId, materialId, skill, userAnswers) => {
  try {
    const token = getTokenFromStorage();
    if (!token) throw new Error("Vui lòng đăng nhập để tính điểm kỹ năng.");

    console.log("[calculateSkillScore] Gửi yêu cầu:", {
      user_id: userId,
      material_id: materialId,
      skill,
      user_answers: userAnswers,
    });

    const response = await fetch(
      `${BASE_URL}/practice-result/calculate-skill-score`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          user_id: userId,
          material_id: materialId,
          skill,
          user_answers: userAnswers,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await checkResponse(response);
      console.error("[calculateSkillScore] Phản hồi lỗi:", errorData);
      throw new Error(errorData.message || "Không thể tính điểm kỹ năng.");
    }

    const data = await checkResponse(response);
    console.log("[calculateSkillScore] Phản hồi thành công:", data);
    return data;
  } catch (error) {
    console.error("[calculateSkillScore] Lỗi:", error.message);
    throw new Error(error.message || "Lỗi khi tính điểm kỹ năng.");
  }
};

const practiceService = {
  getPracticeMaterials,
  getPracticeMaterialDetail,
  submitPractice,
  calculateTotalScore,
  calculateSkillScore,
  getUserAttempts,
};

export default practiceService;