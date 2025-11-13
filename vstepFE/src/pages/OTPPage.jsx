import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../assets/styles/OTP.css";
import { createOtp } from "../services/otpService";
import OtpTermsModal from "../components/security/OtpTermsModal.jsx";

const OTPPage = () => {
  const [otpInput, setOtpInput] = useState(["", "", "", "", "", ""]); // Store 6-digit OTP
  const [showInputModal, setShowInputModal] = useState(false); // OTP input modal
  const [showConfirmModal, setShowConfirmModal] = useState(false); // OTP confirmation modal
  const [generatedOtp, setGeneratedOtp] = useState(null); // Store final OTP
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const userId = localStorage.getItem("user_id");
  const [showTerms, setShowTerms] = useState(false); // Terms modal
  const [accepted, setAccepted] = useState(false); // Terms checkbox

  // Handle OTP input changes
  const handleOtpInputChange = (index, value) => {
    if (/^[0-9]?$/.test(value)) {
      // Allow only numbers
      const newOtpInput = [...otpInput];
      newOtpInput[index] = value;
      setOtpInput(newOtpInput);

      // Auto-focus next input if a digit is entered
      if (value && index < 5) {
        document.getElementById(`otp-input-${index + 1}`).focus();
      }
    }
  };

  // Handle submit in OTP input modal
  const handleInputSubmit = () => {
    const otp = otpInput.join("");
    if (otp.length === 6 && /^[0-9]{6}$/.test(otp)) {
      setShowInputModal(false);
      setShowConfirmModal(true); // Open confirmation modal
    } else {
      setError("Please enter a six-digit Passcode.");
    }
  };

  // Handle confirm in OTP confirmation modal
  const handleConfirmOtp = async () => {
    if (!userId) {
      setError(
        "User information could not be retrieved. Please authenticate again."
      );
      setShowConfirmModal(false);
      return;
    }

    const otp = otpInput.join("");
    setIsLoading(true);
    setError("");

    const response = await createOtp(userId, otp);

    if (response.success) {
      setGeneratedOtp(otp);
      setShowConfirmModal(false);
    } else {
      setShowConfirmModal(false);
      if (response.error.includes("Card not found or OTP already exists")) {
        setError(
          "A  Passcode already exists. Please utilise the existing passcode or contact support for assistance."
        );
      } else if (
        response.error.includes("Valid user_id and 6-digit OTP are required")
      ) {
        setError(
          "The user information or  Passcode provided is invalid. Please attempt again."
        );
      } else {
        setError(
          "An error occurred whilst saving the  Passcode. Please try again."
        );
      }
    }

    setIsLoading(false);
  };

  // Handle cancel in OTP confirmation modal
  const handleCancelConfirm = () => {
    setShowConfirmModal(false);
    setOtpInput(["", "", "", "", "", ""]); // Reset OTP
  };

  // Navigate back to payment page
  const handleReturnToPayment = () => {
    navigate("/payment");
  };

  // Navigate to previous page
  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <div className="otp-page">
      <div className="otp-container">
        {/* Header */}
        <div className="otp-header">
          <button className="back-btn" onClick={handleGoBack}>
            ← Return
          </button>
          <h2 className="otp-title">Generate Your Passcode</h2>
        </div>

        {/* Instruction */}
        <div className="otp-instruction">
          <p>
            Kindly press the button below to enter a six-digit Passcode of your
            choosing.
          </p>
        </div>

        {/* Display saved OTP */}
        {generatedOtp && (
          <div className="otp-message">
            <p>
              The Passcode you entered is: <strong>{generatedOtp}</strong>
            </p>
            <button className="return-btn" onClick={handleReturnToPayment}>
              Return to Payment Page
            </button>
          </div>
        )}

        {/* Display error message */}
        {error && (
          <div className="error-message">
            <p>{error}</p>
            <button className="return-btn" onClick={handleReturnToPayment}>
              Return to Payment Page
            </button>
          </div>
        )}

        {/* OTP input button */}
        {!generatedOtp && !error && (
          <button
            className="confirm-btn"
            onClick={() => setShowInputModal(true)}
            disabled={isLoading || !accepted}>
            {isLoading ? "Processing..." : "Enter Passcode"}
          </button>
        )}

        {/* Terms checkbox */}
        <div className="checkbox-container text-sm text-gray-700 mb-4 flex items-start gap-2">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
          />
          <span>
            I have read and consent to the{" "}
            <button
              type="button"
              onClick={() => setShowTerms(true)}
              className="text-blue-600 underline hover:text-blue-800">
              terms and conditions of passcode usage
            </button>
          </span>
        </div>

        {/* OTP input modal */}
        {showInputModal && (
          <div className="modal otp-input-modal">
            <div className="modal-content">
              <h3>Enter Your Passcode</h3>
              <div className="otp-input-container">
                {otpInput.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-input-${index}`}
                    type="text"
                    maxLength="1"
                    value={digit}
                    onChange={(e) =>
                      handleOtpInputChange(index, e.target.value)
                    }
                    className="otp-input"
                  />
                ))}
              </div>
              <div className="modal-btn-container">
                <button
                  onClick={handleInputSubmit}
                  className="modal-btn modal-btn-primary">
                  Confirm
                </button>
                <button
                  onClick={() => setShowInputModal(false)}
                  className="modal-btn modal-btn-secondary">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* OTP confirmation modal */}
        {showConfirmModal && (
          <div className="modal otp-confirm-modal">
            <div className="modal-content">
              <h3>Confirm Passcode</h3>
              <p>
                The Passcode you entered is:{" "}
                <strong>{otpInput.join("")}</strong>
              </p>
              <p>Please review and confirm the Passcode.</p>
              <div className="modal-btn-container">
                <button
                  onClick={handleConfirmOtp}
                  className="modal-btn modal-btn-primary">
                  Confirm
                </button>
                <button
                  onClick={handleCancelConfirm}
                  className="modal-btn modal-btn-secondary">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        <OtpTermsModal show={showTerms} onClose={() => setShowTerms(false)} />
      </div>
    </div>
  );
};

export default OTPPage;
