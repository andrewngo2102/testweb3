// src/services/redeemService.js
import axios from "axios";
const BASE_URL = process.env.REACT_APP_API_URL + "/api";

export const redeemCode = async (code) => {
  try {
    const response = await axios.post(`${BASE_URL}/redeem`, { code });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Lỗi kết nối server" };
  }
};
