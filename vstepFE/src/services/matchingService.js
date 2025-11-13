const API_URL = process.env.REACT_APP_API_URL + "/api";

const user_data = JSON.parse(localStorage.getItem("user_data") || "{}");

// Nếu bạn muốn auto match với mặc định wants_matching = true,
// và bạn đã có sẵn signature (nếu cần)

export const autoMatch = async (wantsMatching = true, signature = "") => {
  if (!user_data || !user_data.user_id) {
    throw new Error("User data or user ID missing");
  }

  try {
    const response = await fetch(`${API_URL}/matching/${user_data.user_id}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        wants_matching: wantsMatching,
        signature, // nếu backend bắt buộc có chữ ký, nếu không thì bỏ
      }),
    });

    if (!response.ok) {
      // Có thể lấy lỗi trả về của server
      const errData = await response.json();
      throw new Error(
        errData.error || `HTTP error! Status: ${response.status}`
      );
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error calling auto-match API:", error);
    throw error;
  }
};
// ✅ Đặt tại matchingService.js
export const getMatchingHistory = async (user_id) => {
  if (!user_id) {
    throw new Error("User ID missing");
  }

  const response = await fetch(`${API_URL}/match/${user_id}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to fetch matching history");
  }

  const data = await response.json();
  console.log("👉 Matching history from server:", data);
  return data;
};
