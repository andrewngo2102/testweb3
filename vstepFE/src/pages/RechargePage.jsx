import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; // Thêm useNavigate để điều hướng
import { FaMoneyBillWave } from "react-icons/fa";
import "../assets/styles/RechargePage.css";
import {
  rechargeWithCode,
  redeemRechargeCode,
} from "../services/rechargeService";

const RechargePage = () => {
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [generatedCode, setGeneratedCode] = useState(null);
  const [inputCode, setInputCode] = useState("");
  const [message, setMessage] = useState("");
  const [showModal, setShowModal] = useState(false); // State để hiển thị modal
  const userId = localStorage.getItem("user_id");
  const navigate = useNavigate(); // Hook để điều hướng

  const amountOptions = [
    { value: 10000, label: "10,000 đ" },
    { value: 20000, label: "20,000 đ" },
    { value: 50000, label: "50,000 đ" },
    { value: 100000, label: "100,000 đ" },
    { value: 200000, label: "200,000 đ" },
    { value: 500000, label: "500,000 đ" },
  ];

  const handleAmountSelect = (amount) => {
    setSelectedAmount(amount);
  };

  // const generateCode = () => {
  //   const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  //   let result = "";
  //   for (let i = 0; i < 6; i++) {
  //     result += characters.charAt(
  //       Math.floor(Math.random() * characters.length)
  //     );
  //   }
  //   return result;
  // };

  const handleRecharge = async () => {
    if (!selectedAmount) {
      alert("Please select an amount");
      return;
    }

    try {
      const rechargeData = {
        _id: `CODE_${Date.now()}`,
        // code: generateCode(),
        amount: selectedAmount,
        status: "active",
        created_at: new Date().toISOString(),
      };

      // console.log("Data sent to BE:", rechargeData);

      const response = await rechargeWithCode(rechargeData);

      if (response.success) {
        setGeneratedCode(response.data.code);
        setMessage(
          `Your recharge code is: ${response.data.code}. Please enter it below to redeem.`
        );
      } else {
        alert("An error occurred while creating the recharge code");
      }
    } catch (error) {
      console.error("Recharge error:", error);
      alert("An error occurred, please try again");
    }
  };

  const handleRedeem = async () => {
    if (!inputCode) {
      alert("Please enter the recharge code");
      return;
    }

    if (!userId) {
      alert("User ID is not available. Please log in.");
      return;
    }

    try {
      const response = await redeemRechargeCode(inputCode, userId);

      if (response.success) {
        setShowModal(true); // Hiển thị modal khi nạp tiền thành công
        setGeneratedCode(null);
        setInputCode("");
        setSelectedAmount(null);
      } else {
        alert("Invalid or already used code");
      }
    } catch (error) {
      console.error("Redeem error:", error);
      alert("An error occurred while redeeming the code");
    }
  };

  // Hàm để đóng modal và điều hướng về /profile
  const handleCloseModal = () => {
    setShowModal(false);
    navigate("/profile");
  };

  return (
    <div className="recharge-page">
      <div className="recharge-container">
        {/* Title */}
        <h2 className="recharge-title">
          <FaMoneyBillWave className="title-icon" /> Recharge
        </h2>

        {/* Instruction */}
        <p className="recharge-instruction">
          Please select an amount to recharge
        </p>

        {/* Amount selection grid */}
        <div className="amount-grid">
          {amountOptions.map((option) => (
            <div
              key={option.value}
              className={`amount-card ${
                selectedAmount === option.value ? "selected" : ""
              }`}
              onClick={() => handleAmountSelect(option.value)}>
              <span className="amount-text">{option.label}</span>
              {selectedAmount === option.value && (
                <div className="check-icon">✓</div>
              )}
            </div>
          ))}
        </div>

        {/* Total amount and recharge button */}
        <div className="recharge-summary">
          <div className="total-section">
            <span className="total-label">Total amount:</span>
            <span className="total-amount">
              {selectedAmount ? selectedAmount.toLocaleString("vi-VN") : "0"}đ
            </span>
          </div>
          <button
            className="recharge-btn"
            onClick={handleRecharge}
            disabled={!selectedAmount}>
            Generate Code
          </button>
        </div>

        {/* Display generated code and input for redemption */}
        {message && (
          <div className="message-section">
            <p>{message}</p>
            {generatedCode && (
              <div className="redeem-section">
                <input
                  type="text"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  placeholder="Enter your recharge code"
                  className="redeem-input"
                />
                <button className="redeem-btn" onClick={handleRedeem}>
                  Redeem Code
                </button>
              </div>
            )}
          </div>
        )}

        {/* Modal thông báo nạp tiền thành công */}
        {showModal && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h3>Nạp tiền thành công</h3>
              <button className="modal-btn" onClick={handleCloseModal}>
                Quay về trang chủ
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RechargePage;
