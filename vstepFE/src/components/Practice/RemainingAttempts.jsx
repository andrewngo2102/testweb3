import React, { useState, useEffect, useContext } from "react";
import PaymentModal from "../Payment/PaymentModal";
import { AuthContext } from "../../context/AuthContext";
import "../../assets/styles/practice.css";

const RemainingAttempts = ({ materialId, lastResetTime }) => {
  const { remainingAttempts, updateAttempts } = useContext(AuthContext);
  const [timeLeft, setTimeLeft] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const resetTime = new Date(lastResetTime);
      resetTime.setHours(7, 0, 0, 0);

      if (now > resetTime) {
        resetTime.setDate(resetTime.getDate() + 1);
      }

      const diff = resetTime - now;
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      setTimeLeft(`${hours} hours ${minutes} minutes`);
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 60000);
    return () => clearInterval(timer);
  }, [lastResetTime]);

  const handlePaymentClick = () => {
    setShowPaymentModal(true);
  };

  return (
    <div className="remaining-attempts">
      <div className="attempts-info">
        <p>Remaining Attempts: <strong>{remainingAttempts}</strong></p>
        <p>Attempts will reset in: <strong>{timeLeft}</strong></p>
      </div>

      {remainingAttempts === 0 && (
        <button className="payment-button" onClick={handlePaymentClick}>
          Purchase More Attempts
        </button>
      )}

      {showPaymentModal && (
        <PaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          materialId={materialId}
          onSuccess={() => updateAttempts(5)} // Update context on success
        />
      )}
    </div>
  );
};

export default RemainingAttempts;