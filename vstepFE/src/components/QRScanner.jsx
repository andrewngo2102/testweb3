import React, { useEffect, useState, useContext, useCallback } from "react";
import {
  startQRScanner,
  stopQRScanner,
  uploadQRImageFile,
} from "../utils/qrUtils";
import { AuthContext } from "../context/AuthContext";
import CustomAlert from "./CustomAlert";
import authService from "../services/authService";
import "../assets/styles/QRScanner.css";

const QRScanner = () => {
  const { login } = useContext(AuthContext);
  const [isScanning, setIsScanning] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [alert, setAlert] = useState({ isOpen: false });

  const showAlert = (type, title, message, autoClose = false, confirmText = "OK") => {
    setAlert({
      isOpen: true,
      type,
      title,
      message,
      autoClose,
      onConfirm: () => setAlert({ isOpen: false }),
      confirmText,
    });
  };

  const handleScan = useCallback(
    async (decodedData) => {
      setIsProcessing(true);
      try {
        const parsed =
          typeof decodedData === "string"
            ? JSON.parse(decodedData)
            : decodedData;
        const { card_id, user_id, signature } = parsed;

        if (!card_id || !user_id || !signature)
          throw new Error("Missing card_id, user_id or signature.");

        const formData = new FormData();
        formData.append("card_id", card_id);
        formData.append("user_id", user_id);
        formData.append("signature", signature);

        const result = await authService.loginWithQR(formData);

        if (result?.status === "success") {
          const userObject = authService.getUserFromStorage();
          login(userObject);
          window.location.href = "/exam";
        } else {
          showAlert(
            "error",
            "Verification Failed",
            "Invalid signature or card.",
            false,
            "Try Again"
          );
        }
      } catch (err) {
        console.error("Verification Error:", err);
        showAlert("error", "Scan Error", err.message || "QR decode failed.", false, "Try Again");
      } finally {
        setIsProcessing(false);
      }
    },
    [login]
  );

  const toggleScanner = async (active) => {
    setIsScanning(active);
    if (active) {
      setIsProcessing(true);
      await startQRScanner((decodedText) => {
        handleScan(decodedText);
      });
    } else {
      await stopQRScanner();
      setIsProcessing(false);
    }
  };

  const handleUploadQRImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setIsProcessing(true);
    await uploadQRImageFile(file, (parsedData) => {
      handleScan(parsedData);
    }, (errMsg) => {
      showAlert("error", "Image Decode Error", errMsg, false, "Try Again");
      setIsProcessing(false);
    });
    setIsUploading(false);
  };

  useEffect(() => {
    toggleScanner(true);
    return () => stopQRScanner();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="qr-scanner-container">
      <div className="scanner-card">
        <div className="scanner-header">
          <h1>🔐 Connect Your Identity</h1>
          <p>Scan your Web3 card QR to verify your identity</p>
        </div>

        <div className={`qr-frame ${isScanning ? "active" : ""}`}>
          <div id="qr-reader" className="qr-reader" />
          {!isScanning && (
            <div className="qr-placeholder">
              <span className="placeholder-icon">📷</span>
              <p>QR camera inactive</p>
            </div>
          )}
        </div>

        {(isProcessing || isUploading) && (
          <div className="loading-text">
            <span>Processing QR code</span>
            <span className="loading-dots">
              <span className="dot">.</span>
              <span className="dot">.</span>
              <span className="dot">.</span>
            </span>
          </div>
        )}

        <div className="scanner-controls">
          {isScanning ? (
            <button
              className="btn btn-switch"
              onClick={() => toggleScanner(false)}
              disabled={isUploading}>
              📤 Upload QR Image
            </button>
          ) : (
            <div className="upload-controls">
              <label className="btn btn-upload">
                📁 Choose Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadQRImage}
                  disabled={isUploading}
                />
              </label>
              <button
                className="btn btn-scan"
                onClick={() => toggleScanner(true)}>
                🔄 Back to Scanner
              </button>
            </div>
          )}
        </div>
      </div>

      <CustomAlert {...alert} />
    </div>
  );
};

export default QRScanner;