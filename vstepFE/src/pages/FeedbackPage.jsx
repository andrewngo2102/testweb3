import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
import practiceService from "../services/practiceService";
import "../assets/styles/feedback.css";

const FeedbackPage = () => {
  // const navigate = useNavigate();
  const [isElite, setIsElite] = useState(false);
  const [practiceResults, setPracticeResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedResult, setSelectedResult] = useState(null);
  const [feedback, setFeedback] = useState({ comments: [], suggestions: [] });

  useEffect(() => {
    const checkEliteStatus = () => {
      const eliteStatus = localStorage.getItem("is_elite_partner") === "true";
      setIsElite(eliteStatus);
      if (!eliteStatus) {
        setError("Bạn cần là Elite Partner để truy cập trang này.");
      }
    };

    checkEliteStatus();
  }, []);

  useEffect(() => {
    const fetchPracticeResults = async () => {
      try {
        setLoading(true);
        // Tạm thời lấy từ localStorage
        const allResults = JSON.parse(
          localStorage.getItem("practice_results") || "{}"
        );
        const results = Object.entries(allResults).map(([key, value]) => ({
          id: key,
          ...value,
        }));
        setPracticeResults(results);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (isElite) {
      fetchPracticeResults();
    }
  }, [isElite]);

  const handleResultSelect = (result) => {
    setSelectedResult(result);
    setFeedback(result.feedback || { comments: [], suggestions: [] });
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!selectedResult) return;

    try {
      const [practiceId, learnerId] = selectedResult.id.split("_");
      await practiceService.submitFeedback(practiceId, learnerId, feedback);

      // Cập nhật lại danh sách kết quả
      const updatedResults = practiceResults.map((result) =>
        result.id === selectedResult.id ? { ...result, feedback } : result
      );
      setPracticeResults(updatedResults);

      alert("Feedback đã được gửi thành công!");
    } catch (err) {
      alert("Có lỗi xảy ra khi gửi feedback: " + err.message);
    }
  };

  if (!isElite) return null;
  if (loading) return <div className="loading">Đang tải...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="feedback-page">
      <h2>Quản lý Feedback</h2>

      <div className="feedback-container">
        <div className="results-list">
          <h3>Danh sách bài làm</h3>
          {practiceResults.length === 0 ? (
            <p>Chưa có bài làm nào cần feedback</p>
          ) : (
            <div className="results-grid">
              {practiceResults.map((result) => (
                <div
                  key={result.id}
                  className={`result-card ${
                    selectedResult?.id === result.id ? "selected" : ""
                  }`}
                  onClick={() => handleResultSelect(result)}>
                  <div className="result-header">
                    <h4>Bài tập {result.id.split("_")[0]}</h4>
                    <span className="learner-name">
                      Learner: {result.learner_name || "Unknown"}
                    </span>
                  </div>
                  <div className="result-scores">
                    <div className="score-item">
                      <span>Listening:</span>
                      <span>{result.listening_score || 0}</span>
                    </div>
                    <div className="score-item">
                      <span>Reading:</span>
                      <span>{result.reading_score || 0}</span>
                    </div>
                    <div className="score-item">
                      <span>Writing:</span>
                      <span>{result.writing_score || 0}</span>
                    </div>
                    <div className="score-item">
                      <span>Speaking:</span>
                      <span>{result.speaking_score || 0}</span>
                    </div>
                  </div>
                  <div className="result-status">
                    {result.feedback ? (
                      <span className="status feedback-given">
                        Đã gửi feedback
                      </span>
                    ) : (
                      <span className="status pending">Chưa gửi feedback</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedResult && (
          <div className="feedback-form">
            <h3>Chi tiết bài làm & Feedback</h3>
            <div className="practice-details">
              <h4>Thông tin bài làm</h4>
              <div className="answers-section">
                {selectedResult.answers?.map((answer, index) => (
                  <div key={index} className="answer-item">
                    <div className="question">
                      <span className="question-number">Câu {index + 1}:</span>
                      <p>{answer.question}</p>
                    </div>
                    <div className="answer-details">
                      <p
                        className={`answer ${
                          answer.isCorrect ? "correct" : "incorrect"
                        }`}>
                        Đáp án của learner: {answer.userAnswer}
                      </p>
                      {!answer.isCorrect && (
                        <p className="correct-answer">
                          Đáp án đúng: {answer.correctAnswer}
                        </p>
                      )}
                      {answer.explanation && (
                        <p className="explanation">{answer.explanation}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleFeedbackSubmit} className="feedback-input">
              <div className="feedback-group">
                <label>Nhận xét:</label>
                <textarea
                  value={feedback.comments.join("\n")}
                  onChange={(e) =>
                    setFeedback({
                      ...feedback,
                      comments: e.target.value
                        .split("\n")
                        .filter((c) => c.trim()),
                    })
                  }
                  placeholder="Nhập nhận xét của bạn về bài làm..."
                  rows={4}
                />
              </div>
              <div className="feedback-group">
                <label>Gợi ý cải thiện:</label>
                <textarea
                  value={feedback.suggestions.join("\n")}
                  onChange={(e) =>
                    setFeedback({
                      ...feedback,
                      suggestions: e.target.value
                        .split("\n")
                        .filter((s) => s.trim()),
                    })
                  }
                  placeholder="Nhập các gợi ý để cải thiện..."
                  rows={4}
                />
              </div>
              <button type="submit" className="submit-feedback">
                {selectedResult.feedback ? "Cập nhật Feedback" : "Gửi Feedback"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default FeedbackPage;
