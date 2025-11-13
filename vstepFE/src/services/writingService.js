import { API_URL } from "../config";

// Remove /api from API_URL since it's already included
const BASE_URL = API_URL.replace("/api", "");

const writingService = {
  // Lấy chủ đề ngẫu nhiên
  getRandomTopic: async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/writing-topic/random`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Lỗi server khi lấy chủ đề");
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching random topic:", error);
      throw error;
    }
  },

  // Lưu bài viết
  saveEssay: async (essayData) => {
    try {
      const response = await fetch(`${BASE_URL}/api/user-writing/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(essayData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Lỗi khi lưu bài viết");
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error saving essay:", error);
      throw error;
    }
  },
  getUserWritings: async (userId) => {
    if (!userId) {
      throw new Error("userId is required");
    }
    const response = await fetch(`${BASE_URL}/api/user-writing/${userId}`);
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || "Failed to fetch user writings");
    }
    return response.json();
  },
  // Lấy danh sách bài viết
  // getEssays: async () => {
  //   try {
  //     const response = await fetch(`${BASE_URL}/api/user-writing`, {
  //       method: "GET",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${localStorage.getItem("token")}`,
  //       },
  //     });

  //     if (!response.ok) {
  //       const errorData = await response.json();
  //       throw new Error(errorData.message || "Lỗi khi lấy danh sách bài viết");
  //     }

  //     const data = await response.json();
  //     return data;
  //   } catch (error) {
  //     console.error("Error fetching essays:", error);
  //     throw error;
  //   }
  // },

  // Lấy chi tiết bài viết
  // getEssayById: async (id) => {
  //   try {
  //     const response = await fetch(`${BASE_URL}/api/user-writing`, {
  //       method: "GET",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${localStorage.getItem("token")}`,
  //       },
  //     });

  //     if (!response.ok) {
  //       const errorData = await response.json();
  //       throw new Error(errorData.message || "Lỗi khi lấy chi tiết bài viết");
  //     }

  //     const data = await response.json();
  //     return data;
  //   } catch (error) {
  //     console.error("Error fetching essay details:", error);
  //     throw error;
  //   }
  // },

  // // Lấy chi tiết chủ đề
  // getTopicById: async (id) => {
  //   try {
  //     const response = await fetch(`${BASE_URL}/api/writing-topic/`, {
  //       method: "GET",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${localStorage.getItem("token")}`,
  //       },
  //     });

  //     if (!response.ok) {
  //       const errorData = await response.json();
  //       throw new Error(errorData.message || "Lỗi khi lấy chi tiết chủ đề");
  //     }

  //     const data = await response.json();
  //     return data;
  //   } catch (error) {
  //     console.error("Error fetching topic details:", error);
  //     throw error;
  //   }
  // },
};

export default writingService;