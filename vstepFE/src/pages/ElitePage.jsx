import React, { useState, useEffect } from "react";
import { fetchElitePartnerInfo } from "../services/eliteService";
import "../assets/styles/ElitePartner.css";

const ElitePartnerInfo = () => {
  const [partnerInfo, setPartnerInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const userId = localStorage.getItem("user_id");

  const loadEliteInfo = async (userId) => {
    setLoading(true);
    setError("");
    setPartnerInfo(null);

    try {
      const data = await fetchElitePartnerInfo(userId);
      if (typeof data.is_elite_partner !== "undefined") {
        localStorage.setItem(
          "is_elite_partner",
          data.is_elite_partner ? "true" : "false"
        );
      }
      setPartnerInfo(data);
    } catch (err) {
      setError(err.message);
      localStorage.removeItem("is_elite_partner");
    }

    setLoading(false);
  };

  useEffect(() => {
    if (userId) {
      loadEliteInfo(userId);
    }
  }, [userId]);

  if (!userId) {
    return <p>Please log in to view your elite partner info.</p>;
  }

  return (
    <div className="elite-container">
      <h2 className="elite-title">Your Elite Partner Status</h2>
      {loading && <p className="loading-text">Loading...</p>}
      {error && (
        <p className="error-text">
          {error === "User not found or not eligible as Elite Partner"
            ? "We're sorry, you have not yet qualified to become an Elite Partner. Keep pushing forward and striving for excellence—you’re on your way to reaching the top!"
            : error}
        </p>
      )}
      {partnerInfo && (
        <div className="info-card">
          <p className="info-item">
            <span className="info-label">User ID:</span> {partnerInfo.user_id}
          </p>
          <p className="info-item">
            <span className="info-label">Is Elite Partner:</span>{" "}
            {partnerInfo.is_elite_partner ? "Yes" : "No"}
          </p>
          <p className="info-item">
            <span className="info-label">Eligible for Elite:</span>{" "}
            {partnerInfo.eligible_for_elite ? "Yes" : "No"}
          </p>
          <p className="info-item">
            <span className="info-label">Status:</span> {partnerInfo.status}
          </p>
          <p className="info-item">
            <span className="info-label">Elite Benefits:</span>
          </p>
          <ul className="benefits-list">
            {partnerInfo.elite_benefits &&
              Object.entries(partnerInfo.elite_benefits).map(([key, val]) => (
                <li key={key} className="benefits-item">
                  {key.replace(/_/g, " ")}: {val ? "Yes" : "No"}
                </li>
              ))}
          </ul>
          {partnerInfo.revocation_reason && (
            <p className="info-item">
              <span className="info-label">Revocation Reason:</span>{" "}
              {partnerInfo.revocation_reason}
            </p>
          )}
          {partnerInfo.revocation_date && (
            <p className="info-item">
              <span className="info-label">Revocation Date:</span>{" "}
              {new Date(partnerInfo.revocation_date).toLocaleDateString()}
            </p>
          )}
          <p className="info-item">
            <span className="info-label">Last Verification:</span>{" "}
            {new Date(partnerInfo.last_verification_date).toLocaleString()}
          </p>
        </div>
      )}
    </div>
  );
};

export default ElitePartnerInfo;