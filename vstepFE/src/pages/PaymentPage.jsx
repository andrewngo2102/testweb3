import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import paymentService from "../services/paymentService";
import { getUserProfile } from "../services/userService";
import { formatAmount } from "../components/profileComponents/ProfileHeader";
import "../assets/styles/payment.css";
import CustomAlert from "../components/CustomAlert"; // Adjust path if needed

const PaymentPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [signatureDigits, setSignatureDigits] = useState([
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
  ]);
  const [userData, setUserData] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [otpCreationFailed, setOtpCreationFailed] = useState(false);
  const [alert, setAlert] = useState({
    isOpen: false,
    type: "info",
    title: "",
    message: "",
    autoClose: false,
    onConfirm: null,
  });

  const otpInputs = useRef([]);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const data = await getUserProfile();
        if (data) {
          setUserData(data);
          localStorage.setItem("userData", JSON.stringify(data));

          if (data.signature) {
            const digits = data.signature.match(/[0-9]/g) || [];
            const randomDigits = [];
            while (randomDigits.length < 8 && digits.length > 0) {
              const index = Math.floor(Math.random() * digits.length);
              randomDigits.push(digits.splice(index, 1)[0]);
            }
            setSignatureDigits(
              randomDigits.concat(Array(8 - randomDigits.length).fill(""))
            );
          }
        } else {
          setError("Failed to load user data. Please try again.");
        }
      } catch (err) {
        setError("Failed to load user data: " + err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, []);

  const showAlert = (
    type,
    title,
    message,
    autoClose = false,
    onConfirm = null,
    confirmText = "OK"
  ) => {
    setAlert((prev) => ({
      ...prev,
      isOpen: true,
      type,
      title,
      message,
      autoClose,
      onConfirm,
      confirmText,
    }));
    console.log("Alert triggered:", { type, title, message, autoClose });
  };

  const closeAlert = () => {
    setAlert((prev) => ({ ...prev, isOpen: false }));
  };

  const handlePayment = async () => {
    if (!userData?.card_id) {
      showAlert(
        "error",
        "Registration Required",
        "Kindly ensure your card is registered within your profile prior to proceeding with payment. <a href='/card/register'>Register now</a>.",
        false
      );
      return;
    }

    const balance = userData?.balance || 0;
    const amount = 10000;

    if (balance < amount) {
      showAlert(
        "error",
        "Insufficient Balance",
        "Insufficient balance. Please top up your account.",
        false,
        () => navigate("/recharge"), // Điều hướng sang /recharge khi nhấn nút
        "Recharge" // Thay "Nạp tiền" bằng "Recharge"
      );
      return;
    }

    setStep(1);
    setShowModal(true);
    setError("");
    setOtpCreationFailed(false);
    setOtp(["", "", "", "", "", ""]);
  };

  const handleOtpChange = async (index, value) => {
    if (!/^\d?$/.test(value)) return;

    if (otp[index] === value) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      for (let i = index + 1; i < 6; i++) {
        newOtp[i] = "";
      }
      setOtp([...newOtp]);
      otpInputs.current[index + 1].focus();
    }

    const otpValue = newOtp.join("");
    if (otpValue.length === 6 && /^\d{6}$/.test(otpValue)) {
      await handleSubmit(otpValue);
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputs.current[index - 1].focus();
    }
  };

  const handleSubmit = async (otpValue) => {
    if (submitting) return;

    if (step === 1 && (otpValue.length !== 6 || !/^\d{6}$/.test(otpValue))) {
      showAlert(
        "error",
        "Invalid OTP",
        "Please enter a valid 6-digit OTP.",
        false
      );
      return;
    }

    setSubmitting(true);
    try {
      setLoading(true);
      setError("");
      const amount = 10000;
      const transaction_type = "payment";
      let response;

      if (step === 1) {
        response = await paymentService.createPayment({
          user_id: userData.user_id,
          card_id: userData.card_id,
          amount,
          description:
            "Payment to unlock an additional five examination attempts",
          transaction_type,
          user_OTP: otpValue,
        });

        if (response.status === "otp_verified") {
          setStep(2);
        } else if (response.status === "otp_invalid") {
          setShowModal(false);
          showAlert(
            "error",
            "OTP Verification Failed",
            "Failed to verify OTP. Please try again or create a new OTP.",
            false,
            () => {
              setShowModal(true);
              closeAlert();
            },
            "Enter OTP Again"
          );
          setOtp(["", "", "", "", "", ""]);
        }
      } else if (step === 2) {
        response = await paymentService.createPayment({
          user_id: userData.user_id,
          card_id: userData.card_id,
          amount,
          description:
            "Payment to unlock an additional five examination attempts",
          transaction_type,
          user_OTP: otpValue,
          signature: userData.signature,
        });
      }

      if (response.status === "pending") {
        navigate("/practice");
        setShowModal(false);
      } else if (response.status !== "otp_verified" && step === 1) {
        showAlert(
          "error",
          "Payment Failed",
          "Payment initiation failed. Please try again.",
          false
        );
        setShowModal(true);
      } else if (step === 2 && response.status !== "pending") {
        showAlert(
          "error",
          "Payment Failed",
          "Transaction confirmation failed. Please try again.",
          false
        );
        setShowModal(true);
      }
    } catch (err) {
      if (err.message.includes("OTP")) {
        setShowModal(false);
        showAlert(
          "error",
          "OTP Verification Failed",
          "Failed to verify OTP. Please try again or create a new OTP.",
          false,
          () => {
            setShowModal(true);
            closeAlert();
          },
          "Enter OTP Again"
        );
        setOtp(["", "", "", "", "", ""]);
      } else {
        showAlert(
          "error",
          "Payment Error",
          err.message || "Error processing payment.",
          false
        );
        setShowModal(true);
      }
    } finally {
      setLoading(false);
      setSubmitting(false);
    }
  };

  const handleCreateOtpRedirect = () => {
    const userId = localStorage.getItem("user_id");
    if (!userId) {
      navigate("/login");
    } else {
      navigate("/otp");
    }
  };

  const handleBackToPayment = () => {
    setShowModal(false);
    setStep(1);
    setOtp(["", "", "", "", "", ""]);
    setError("");
    setOtpCreationFailed(false);

    if (userData?.signature) {
      const digits = userData.signature.match(/[0-9]/g) || [];
      const randomDigits = [];
      while (randomDigits.length < 8 && digits.length > 0) {
        const index = Math.floor(Math.random() * digits.length);
        randomDigits.push(digits.splice(index, 1)[0]);
      }
      setSignatureDigits(
        randomDigits.concat(Array(8 - randomDigits.length).fill(""))
      );
    } else {
      setSignatureDigits(["", "", "", "", "", "", "", ""]);
    }
  };

  useEffect(() => {
    if (alert.isOpen && alert.autoClose) {
      const timer = setTimeout(() => {
        if (alert.onConfirm) {
          alert.onConfirm();
        } else {
          closeAlert();
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [alert.isOpen, alert.autoClose, alert.onConfirm, alert]);

  if (loading && !userData) {
    return <div className="loading-message">Loading...</div>;
  }

  return (
    <div className="payment-page">
      <div className="payment-container">
        <h1>Purchase Additional Examination Attempts</h1>
        <div className="payment-details">
          <h2>Payment</h2>
          <div className="payment-info">
            <p>
              Cost: <strong>{formatAmount(10000)}</strong>
            </p>
            <p>
              Current Balance:{" "}
              <strong>{formatAmount(userData?.balance || 0)}</strong>
            </p>
            <p>Upon successful payment, you will receive:</p>
            <ul>
              <li>An additional five examination attempts</li>
              <li>Immediate continuation of your practice sessions</li>
            </ul>
          </div>
          {error && (
            <div
              className="error-message"
              dangerouslySetInnerHTML={{ __html: error }}
            />
          )}
          <button
            className="payment-button"
            onClick={handlePayment}
            disabled={loading || !userData}>
            {loading ? "Processing..." : "Proceed to Payment"}
          </button>
        </div>
      </div>

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <button
              className="close-modal-button"
              onClick={handleBackToPayment}>
              ×
            </button>
            <h2>{step === 1 ? "Enter OTP" : "Confirm Transaction"}</h2>
            {step === 1 && !otpCreationFailed && (
              <div className="otp-message">
                <p>
                  Haven’t acquired an OTP yet?{" "}
                  <span
                    onClick={handleCreateOtpRedirect}
                    className="create-otp-link-text">
                    Kindly proceed here to generate one
                  </span>
                </p>
                <div className="otp-input-container">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      type="text"
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      maxLength={1}
                      className="otp-input-box"
                      ref={(el) => (otpInputs.current[index] = el)}
                      autoFocus={index === 0}
                      autoComplete="off"
                    />
                  ))}
                </div>
                <div className="otp-actions">
                  <button
                    onClick={() => handleSubmit(otp.join(""))}
                    disabled={
                      loading ||
                      submitting ||
                      otp.join("").length !== 6
                    }
                    className="otp-button">
                    {loading ? "Verifying..." : "Verify OTP"}
                  </button>
                </div>
              </div>
            )}
            {step === 2 && (
              <div className="transaction-form">
                <div className="transaction-detail">
                  <p>
                    <span>User ID:</span>
                    <strong>{userData?.user_id || "N/A"}</strong>
                  </p>
                  <p>
                    <span>Amount:</span>
                    <strong>{formatAmount(10000)}</strong>
                  </p>
                  <p>
                    <span>Transaction Type:</span>
                    <strong>Payment</strong>
                  </p>
                  <p>
                    <span>Description:</span>
                    <strong>Unlock 5 additional examination attempts</strong>
                  </p>
                </div>
                <div className="signature-container">
                  <p>Your Signature:</p>
                  <div className="otp-input-container">
                    {signatureDigits.map((digit, index) => (
                      <input
                        key={index}
                        type="text"
                        value={digit}
                        readOnly
                        className="otp-input-box"
                        maxLength={1}
                      />
                    ))}
                  </div>
                </div>
                <div className="otp-actions">
                  <button
                    onClick={() => handleSubmit(otp.join(""))}
                    disabled={loading || submitting}
                    className="otp-button">
                    {loading ? "Verifying..." : "Confirm Transaction"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <CustomAlert
        isOpen={alert.isOpen}
        type={alert.type}
        title={alert.title}
        message={alert.message}
        autoClose={alert.autoClose}
        autoCloseTime={2000}
        onClose={closeAlert}
        onConfirm={alert.onConfirm}
        confirmText={alert.confirmText}
      />
    </div>
  );
};

export default PaymentPage;