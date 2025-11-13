import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import writingService from "../../services/writingService";
import "../../assets/styles/writing.css";

const EssayDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [essay, setEssay] = useState(null);
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadEssayDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadEssayDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const essayData = await writingService.getEssayById(id);
      setEssay(essayData);

      // Lấy thông tin chủ đề
      const topicData = await writingService.getTopicById(essayData.topic_id);
      setTopic(topicData);
    } catch (err) {
      setError("Không thể tải thông tin bài viết. Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  };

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

  if (loading) return <div className="loading">Đang tải...</div>;
  if (error) return <div className="error-message">{error}</div>;
  if (!essay || !topic) return null;

  return (
    <div className="essay-detail-container">
      <h1>Chi Tiết Bài Viết</h1>
      <div className="essay-detail-card">
        <div className="topic-section">
          <h2>{topic.title}</h2>
          <p>{topic.description}</p>
        </div>

        <div className="essay-content">
          <h3>Nội dung bài viết:</h3>
          <div
            className="essay-text"
            dangerouslySetInnerHTML={{ __html: essay.written_essay }}
          />
        </div>

        <div className="reactions-section">
          <h3>Phản ứng:</h3>
          <div className="reactions">
            {Object.entries(essay.reactions).map(([type, count]) => (
              <div key={type} className="reaction-item">
                <span className="reaction-emoji">{getReactionEmoji(type)}</span>
                <span className="reaction-count">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="score-section">
          <h3>Điểm số:</h3>
          <div className="score">{essay.total_score}/10</div>
        </div>

        <div className="button-group">
          <button
            className="back-button"
            onClick={() => navigate("/writing/list")}>
            Quay lại
          </button>
          <button
            className="new-essay-button"
            onClick={() => navigate("/writing/topic")}>
            Viết bài mới
          </button>
        </div>
      </div>
    </div>
  );
};

export default EssayDetail;
