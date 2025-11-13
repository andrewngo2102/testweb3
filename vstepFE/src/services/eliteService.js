// 📁 /src/services/eliteService.js

const BASE_URL = process.env.REACT_APP_API_URL + "/api";

export const fetchElitePartnerInfo = async (userId) => {
  if (!userId) {
    throw new Error("userId is required");
  }

  const response = await fetch(`${BASE_URL}/elite-partner/${userId}`);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const errorMsg = errorData.message || "Failed to fetch elite partner info";
    throw new Error(errorMsg);
  }

  return response.json();
};