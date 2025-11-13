import React, { useState, useEffect } from "react";
import { createCard } from "../utils/cardUtils";
import { v4 as uuidv4 } from "uuid";
import "../assets/styles/CreateCards.css";
import { useNavigate, useLocation } from "react-router-dom";

const CreateCards = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [qrCode, setQrCode] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.fromLogin) {
      (async () => {
        const Swal = (await import("sweetalert2")).default;
        await Swal.fire({
          icon: "info",
          title: "Identification Required",
          text: "To proceed with system access, you are kindly requested to generate a personal identification card containing your unique QR code.",
          confirmButtonText: "Understood",
        });
      })();
    }
  }, [location]);

  const handleCreateCard = async () => {
    setLoading(true);
    setError("");
    setQrCode("");

    const user_id = uuidv4();
    const Swal = (await import("sweetalert2")).default;

    await Swal.fire({
      icon: "info",
      title: "Purpose of Identification Card",
      html: `
        <p style="text-align: left;">
          This digital identification card serves as your personal credential within the system. 
          It contains a secure QR code that will be utilised for subsequent logins.
          Please ensure that you retain this card securely.
        </p>`,
      confirmButtonText: "Proceed to Create Card",
    });

    const { value: studentID } = await Swal.fire({
      title: "Enter Student Identification Number",
      input: "text",
      inputLabel: "Student ID",
      inputPlaceholder: "e.g., 2012345",
      showCancelButton: true,
      confirmButtonText: "Generate Card",
      cancelButtonText: "Cancel",
      inputValidator: (value) => {
        if (!value) {
          return "A valid Student ID is mandatory to proceed.";
        }
      },
    });

    if (!studentID) {
      setLoading(false);
      return setError("Generation aborted. Student ID is required to proceed.");
    }

    try {
      const response = await createCard(user_id, studentID);
      const qr = response.card.qr_code;
      setQrCode(qr);

      // Automatically trigger download
      const a = document.createElement("a");
      a.href = qr;
      a.download = `qr_card_${user_id}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      // Notify and redirect
      await Swal.fire({
        icon: "success",
        title: "Card Created Successfully",
        text: "Your identification card has been generated and downloaded. You will now be redirected to the login page.",
        timer: 3000,
        showConfirmButton: false,
      });

      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (err) {
      const rawError = err?.response?.data?.error || err?.messagemessage;
      const serverError = rawError?.split("\n")[0];
      if (serverError) {
        // Lỗi do backend rõ ràng
        setError(serverError);
      } else {
        // Lỗi không rõ ràng (client-side hoặc JS lỗi)
        setError(
          "An unexpected error occurred during the card creation process. Kindly attempt the operation once more."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-card-container">
      <h2 className="title">Digital Identification Card Creation</h2>
      <p className="instruction">
        In order to access this system securely, it is necessary to generate a
        personal identification card. This card includes a unique QR code that
        will serve as your credential for future authentications.
      </p>

      <button
        onClick={handleCreateCard}
        disabled={loading}
        className="create-button">
        {loading ? "Processing Request..." : "Generate Access Card"}
      </button>

      {error && <p className="error-message">{error}</p>}

      {qrCode && (
        <div className="qr-preview">
          <img src={qrCode} alt="QR Code" className="qr-image" />
          <p className="qr-description">
            ✅ Your card has been successfully generated. The QR code has been
            downloaded to your device. Please store it in a safe and accessible
            location.
          </p>
        </div>
      )}
    </div>
  );
};

export default CreateCards;
