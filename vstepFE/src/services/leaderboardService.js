import axios from "axios";
import { getUserId } from "../store/localStore";
const BASE_URL = process.env.REACT_APP_API_URL + "/api"; // Đảm bảo rằng bạn import đúng file

const leaderboardService = {
  getLeaderboard: async () => {
    try {
      const response = await fetch(`${BASE_URL}/leaderboard/`);
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      const data = await response.json();
      return data; // Trả về đúng data mà API trả (mảng hoặc object)
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      throw error;
    }
  },

  calculateScore: async (userId) => {
    try {
      const response = await fetch(`${BASE_URL}/leaderboard/calculate-score`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId,
        },
        body: JSON.stringify({}),
      });
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error calculating leaderboard score:", error);
      throw error;
    }
  },

  updateRanking: async () => {
    try {
      const response = await fetch(`${BASE_URL}/leaderboard/update-ranking`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error updating ranking:", error);
      throw error;
    }
  },
};
export const getLeaderboardByUser = async () => {
  try {
    const user_id = getUserId();

    const response = await axios.get(`${BASE_URL}/leaderboard/${user_id}`);
    return response.data;
  } catch (error) {
    console.error("Lỗi khi lấy leaderboard của user:", error);
    throw error;
  }
};

/**
 * Get all leaderboard
 */
export const getAllLeaderboard = async () => {
  try {
    const response = await axios.get(`${BASE_URL}`);
    return response.data;
  } catch (error) {
    console.error("Lỗi khi lấy toàn bộ leaderboard:", error);
    throw error;
  }
};

export default leaderboardService;
