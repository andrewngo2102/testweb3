import React, { useState } from "react";
import "../../assets/styles/MatchingPopup.css";
import { autoMatch } from "../../services/matchingService";

const MatchingPopup = ({ userId, signature, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleConfirm = async (wantsMatching) => {
    setLoading(true);
    setMessage("");
    try {
      if (wantsMatching) {
        // Gửi API khi user đồng ý matching
        const result = await autoMatch(userId, true, signature);
        setMessage(result.message || "You have joined the matching program.");
      } else {
        // User từ chối matching, không gọi API, chỉ hiện thông báo hoặc đóng popup
        setMessage("You have chosen not to participate in matching.");
        // Nếu muốn tự động đóng popup sau vài giây:
        setTimeout(onClose, 2000);
      }
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="popup-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="popup-title">
      <div className="popup-box">
        <header className="popup-header">
          <h2 id="popup-title">🎓 Join the Academic Matching Initiative</h2>
        </header>

        <section className="popup-content">
          <p className="popup-description">
            Would you wish to partake in our scholarly matching programme,
            designed to connect like-minded individuals pursuing similar
            academic aspirations?
          </p>

          <div className="popup-terms">
            <h3>📘 Terms of Engagement:</h3>
            <ul>
              <li>
                You shall be matched with fellow learners who share common
                academic objectives.
              </li>
              <li>
                By enrolling, you grant consent to share relevant study
                information to facilitate an effective matching process.
              </li>
              <li>
                You retain the liberty to withdraw from the group at any given
                moment, without prejudice.
              </li>
            </ul>
            <p className="terms-note">
              By selecting "Yes", you solemnly affirm your agreement with our{" "}
              <a
                href="/terms"
                className="popup-link"
                target="_blank"
                rel="noopener noreferrer">
                terms of service
              </a>
              .
            </p>
          </div>
        </section>

        <footer className="popup-actions">
          <button
            className="btn-confirm"
            onClick={() => handleConfirm(true)}
            disabled={loading}>
            ✅ Yes, I wish to participate
          </button>
          <button
            className="btn-cancel"
            onClick={() => handleConfirm(false)}
            disabled={loading}>
            ❌ No, thank you kindly
          </button>
        </footer>

        {message && <p className="popup-message">{message}</p>}

        <button
          className="popup-close"
          onClick={onClose}
          aria-label="Close popup"
          disabled={loading}>
          ✕
        </button>
      </div>
    </div>
  );
};

export default MatchingPopup;
