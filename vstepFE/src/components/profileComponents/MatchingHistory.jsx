import React, { useEffect, useState } from "react";
import { getMatchingHistory } from "../../services/matchingService";
import "../../assets/styles/MatchingHistory.css";

const MatchingHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const user_data = JSON.parse(localStorage.getItem("user_data") || "{}");

  useEffect(() => {
    if (!user_data.user_id) return;

    setLoading(true);
    setError("");

    getMatchingHistory(user_data.user_id)
      .then((data) => {
        const matches = (data?.matches || []).map((match) => {
          return {
            ...match,
            matched_at: match.matched_at || match.log?.matched_at || null,
            status: match.status || match.log?.status || "unknown",
            signature: match.signature || match.log?.signature || "N/A",
            role: match.learner_id === user_data.user_id ? "Learner" : "Elite",
          };
        });

        setHistory(matches);
      })
      .catch((err) => {
        setError(err.message || "Error loading matching history");
      })
      .finally(() => setLoading(false));
  }, [user_data.user_id]);

  return (
    <div className="matching-history-container">
      <h2>📄 Matching History</h2>
      {loading && <p className="info-text">Loading matching history...</p>}
      {error && <p className="error-text">{error}</p>}
      {!loading && !error && history.length === 0 && (
        <p className="info-text">No matching history found for this user.</p>
      )}
      <ul className="match-list">
        {history.map((match) => (
          <li key={match._id} className="match-card">
            <p>
              <strong>You are:</strong> {match.role}
            </p>
            <p>
              <strong>Match ID:</strong> {match._id}
            </p>
            <p>
              <strong>Matched With:</strong>{" "}
              {match.role === "Learner" ? match.elite_id : match.learner_id}
            </p>
            <p>
              <strong>Matched At:</strong>{" "}
              {match.matched_at
                ? new Date(match.matched_at).toLocaleString()
                : "N/A"}
            </p>
            <p>
              <strong>End At:</strong>{" "}
              {match.end_at ? new Date(match.end_at).toLocaleString() : "N/A"}
            </p>
            <p>
              <strong>Status:</strong> {match.status}
            </p>
            <p>
              <strong>Signature:</strong> {match.signature}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MatchingHistory;
