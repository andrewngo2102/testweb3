import React from "react";
import { useNavigate } from "react-router-dom";
import "../../assets/styles/payment.css";

const PaymentModal = ({ isOpen, onClose, remainingAttempts }) => {
  const navigate = useNavigate();

  const handlePaymentClick = () => {
    onClose();
    navigate("/payment"); // Redirect to payment page
  };

  if (!isOpen) return null;

  return (
    <div className="payment-modal-overlay">
      <div className="payment-modal">
        <button
          className="modal-close-button"
          onClick={onClose}
          aria-label="Close">
          &times;
        </button>

        <h2>Free Attempt Limit Reached</h2>

        <div className="payment-info">
          <p>
            You have exhausted your quota of free attempts (remaining attempts:{" "}
            {remainingAttempts})
          </p>
          <p>To continue practising, please:</p>
          <ul>
            <li>Make a payment of 10,000 VND</li>
            <li>Receive an additional 5 attempts</li>
          </ul>
        </div>

        <div className="payment-actions">
          <button className="payment-button" onClick={handlePaymentClick}>
            Proceed to Payment Page
          </button>
          <button className="cancel-button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
