const BASE_URL = process.env.REACT_APP_API_URL + "/api";
export const createOtp = async (userId, otp) => {
  try {
    const response = await fetch(`${BASE_URL}/cards/update-otp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_id: userId,
        user_OTP: otp,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      return { success: true, data };
    } else {
      throw new Error(data.message || "Không thể tạo OTP");
    }
  } catch (error) {
    console.error("Lỗi trong createOtp:", error);
    return { success: false, error: error.message };
  }
};
