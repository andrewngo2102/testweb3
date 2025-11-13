// src/services/transactionService.js
import axios from "axios";
const BASE_URL = process.env.REACT_APP_API_URL + "/api";

export const getTransactionsByUserId = async (userId) => {
  const res = await axios.get(`${BASE_URL}/transaction/${userId}`);
  return res.data;
};
export const getRefundLogByUserId = async (userId) => {
  const res = await axios.get(`${BASE_URL}/refundlogs/${userId}`);
  return res.data;
};
