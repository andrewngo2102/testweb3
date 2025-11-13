import React, { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import practiceService from "../services/practiceService";
import "../assets/styles/practice-result.css";
import "../assets/styles/feedback.css";

const PracticeResult = () => {
  const { practiceId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isElite, setIsElite] = useState(false);
  const [learnerId, setLearnerId] = useState(null);

  useEffect(() => {
    const checkEliteStatus = async () => {
      const eliteStatus = localStorage.getItem("is_elite_partner") === "true";
      setIsElite(eliteStatus);
      // Lấy learner_id từ query params nếu là Elite Partner
      const params = new URLSearchParams(location.search);
      const learnerIdFromParams = params.get("learner_id");
      if (eliteStatus && learnerIdFromParams) {
        setLearnerId(learnerIdFromParams);
      }
    };
    checkEliteStatus();
  }, [location]);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        setLoading(true);
        const data =
          isElite && learnerId
            ? await practiceService.getLearnerPracticeResult(
                practiceId,
                learnerId
              )
            : await practiceService.getPracticeResult(practiceId);
        setResult(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (practiceId) {
      fetchResult();
    }
  }, [practiceId, isElite, learnerId]);

  const handleViewFeedback = () => {
    if (isElite) {
      navigate(`/feedback?practice_id=${practiceId}&learner_id=${learnerId}`);
    } else {
      navigate(`/feedback?practice_id=${practiceId}`);
    }
  };

  if (loading) return <div className="loading">Đang tải kết quả...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!result)
    return <div className="error">Không tìm thấy kết quả bài làm</div>;

  return (
    <div className="practice-result-container">
      <h2>Kết quả bài làm</h2>
      <div className="result-summary">
        <div className="score-section">
          <h3>Điểm số</h3>
          <div className="score-grid">
            <div className="score-item">
              <span className="label">Listening:</span>
              <span className="value">{result.listening_score || 0}</span>
            </div>
            <div className="score-item">
              <span className="label">Reading:</span>
              <span className="value">{result.reading_score || 0}</span>
            </div>
            <div className="score-item">
              <span className="label">Writing:</span>
              <span className="value">{result.writing_score || 0}</span>
            </div>
            <div className="score-item">
              <span className="label">Speaking:</span>
              <span className="value">{result.speaking_score || 0}</span>
            </div>
          </div>
        </div>
        <div className="answers-section">
          <h3>Chi tiết bài làm</h3>
          {result.answers?.map((answer, index) => (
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
                  Đáp án của bạn: {answer.userAnswer}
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
        <div className="feedback-section">
          <button onClick={handleViewFeedback} className="submit-feedback">
            {isElite ? "Gửi Feedback" : "Xem Feedback"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PracticeResult;
