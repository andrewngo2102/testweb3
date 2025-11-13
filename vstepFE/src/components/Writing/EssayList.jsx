// /src/components/Writing/EssayList.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import writingService from "../../services/writingService";
import "../../assets/styles/writing.css";
import EssayDetailModal from "./EssayDetailModal";
const EssayList = () => {
  const [essays, setEssays] = useState([]); // mảng các bài viết
  const [totalScore, setTotalScore] = useState(0); // tổng điểm
  const [totalWritings, setTotalWritings] = useState(0); // tổng số bài
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [selectedEssay, setSelectedEssay] = useState(null);
  useEffect(() => {
    const loadUserEssays = async () => {
      try {
        setLoading(true);
        setError(null);

        // Lấy userId từ localStorage (chính là user đã đăng nhập)
        const userId = localStorage.getItem("user_id");
        if (!userId) {
          throw new Error("User not logged in");
        }

        // Gọi API backend: GET /user-writing/:userId
        const data = await writingService.getUserWritings(userId);
        // data = { total_writings, total_score, writings }

        setEssays(data.writings || []);
        setTotalScore(data.total_score || 0);
        setTotalWritings(data.total_writings || 0);
      } catch (err) {
        console.error("Error loading user writings:", err);
        // Nếu server trả về lỗi 404 (no writings), bạn có thể hiển thị message tương ứng
        if (
          err.message.includes("Không có bài viết") ||
          err.message.includes("404")
        ) {
          setEssays([]);
          setTotalScore(0);
          setTotalWritings(0);
        } else {
          setError(
            err.message || "Unable to load essays. Please try again later."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    loadUserEssays();
  }, []);

  // const handleViewDetail = (essayId) => {
  //   navigate(`/writing/detail/${essayId}`);
  // };

  const getReactionEmoji = (type) => {
    const emojis = {
      like: "👍",
      love: "❤️",
      wow: "😮",
      angry: "😠",
      haha: "😂",
    };
    return emojis[type] || "";
  };

  if (loading) {
    return <div className="loading">Loading your essays...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }
  const handleEssayClick = (essay) => {
    setSelectedEssay(essay);
  };
  return (
    <div className="essay-list-container">
      <h1>Your Writing History</h1>

      {/* Hiển thị tổng số bài viết và tổng điểm */}
      <div className="summary">
        <p>
          <strong>Total Essays:</strong> {totalWritings}
        </p>
        <p>
          <strong>Total Score:</strong> {totalScore}/10
        </p>
      </div>

      {essays.length > 0 ? (
        <div className="essay-grid">
          {essays.map((essay) => (
            <div
              key={essay._id}
              className="essay-card"
              onClick={() => handleEssayClick(essay)}
              style={{ cursor: "pointer" }}>
              <div className="essay-preview">
                <h3>{essay.topic_title || essay.topic?.title}</h3>
                <p>
                  {essay.written_essay
                    .replace(/<[^>]+>/g, "") // xóa HTML tags nếu có
                    .substring(0, 150)}
                  ...
                </p>
              </div>

              {/* Phần reaction nếu tồn tại */}
              {essay.reactions && (
                <div className="reactions">
                  {Object.entries(essay.reactions).map(
                    ([type, count]) =>
                      count > 0 && (
                        <span key={type} className="reaction">
                          {getReactionEmoji(type)} {count}
                        </span>
                      )
                  )}
                </div>
              )}

              <div className="score">
                <strong>Score:</strong> {essay.total_score ?? "N/A"}/10
              </div>

              {/* <button
                className="view-detail-button"
                onClick={() => handleViewDetail(essay._id)}>
                View Details
              </button> */}
            </div>
          ))}
        </div>
      ) : (
        <div className="no-essays">
          <p>You have not composed any essays yet.</p>
          <button
            className="start-writing-button"
            onClick={() => navigate("/writing/topic")}>
            Commence Composition
          </button>
        </div>
      )}
      <EssayDetailModal
        essay={selectedEssay}
        onClose={() => setSelectedEssay(null)}
      />
    </div>
  );
};

export default EssayList;
