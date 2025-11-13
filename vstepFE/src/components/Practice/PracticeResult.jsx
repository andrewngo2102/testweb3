import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../../assets/styles/practice.css";

const PracticeResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { result, answers, material } = location.state || {};
  console.log("Kết quả nhận được:", result);

  // if (!location.state) {
  //   return (
  //     <div className="error-message">
  //       Result not found. Kindly revisit your attempt.
  //     </div>
  //   );
  // }

  // Lấy skill_scores từ autoGradeData
  // const skill_scores = result?.autoGradeData?.skill_scores || {};
  const skill = location.pathname.split("/")[2]; // Lấy kỹ năng từ URL

  // const getScoreSummary = () => {
  //   if (!skill_scores || !skill_scores[skill]) return { score: 0, total: 0 };
  //   const parts = skill_scores[skill];
  //   const score = Object.values(parts).reduce((sum, val) => sum + val, 0);
  //   const total = skill === "reading" ? 100 : skill === "writing" ? 50 : 75; // Maximum: reading (4*25), writing (2*25), listening/speaking (3*25)
  //   return { score, total };
  // };

  // const { score, total } = getScoreSummary();
  // const percentage = total > 0 ? (score / total) * 100 : 0;
  // let resultClass = "";
  // let resultText = "";

  // if (skill === "writing" || skill === "speaking") {
  //   resultClass = "score-pending";
  //   resultText = "Chờ chấm điểm";
  // } else if (percentage >= 80) {
  //   resultClass = "score-excellent";
  //   resultText = "Xuất sắc!";
  // } else if (percentage >= 60) {
  //   resultClass = "score-good";
  //   resultText = "Tốt!";
  // } else if (percentage >= 40) {
  //   resultClass = "score-average";
  //   resultText = "Trung bình";
  // } else {
  //   resultClass = "score-poor";
  //   resultText = "Cần cải thiện";
  // }

  // Gộp tất cả câu hỏi từ các phần thành danh sách phẳng
  const getAllQuestions = () => {
    if (!material || !material[skill]) {
      console.warn("Thiếu dữ liệu material hoặc skill:", material, skill);
      return [];
    }
    const questions = [];
    material[skill].forEach((section, sectionIndex) => {
      if (section.questions && Array.isArray(section.questions)) {
        section.questions.forEach((question) => {
          questions.push({
            ...question,
            part: sectionIndex + 1,
          });
        });
      }
    });
    console.log("Tất cả câu hỏi:", questions);
    console.log("Câu trả lời người dùng:", answers);
    return questions;
  };

  return (
    <div className="practice-result">
      <h2>Practice Performance Report</h2>

      {/* <div className="result-summary">
        <div className={`score-display ${resultClass}`}>
          <span>
            {skill === "writing" || skill === "speaking"
              ? "Đã nộp bài"
              : `${score}/${total} (${percentage.toFixed(1)}%)`}
          </span>
          <div className="result-text">{resultText}</div>
        </div>

        <div className="result-details">
          {(skill === "listening" || skill === "reading") && (
            <>
              <div className="detail-item">
                <span className="detail-label">Điểm số</span>
                <span className="detail-value">{score}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Điểm tối đa</span>
                <span className="detail-value">{total}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Tỷ lệ đúng</span>
                <span className="detail-value">{percentage.toFixed(1)}%</span>
              </div>
            </>
          )}
          {material && (
            <>
              <div className="detail-item">
                <span className="detail-label">Trình độ</span>
                <span className="detail-value">{material.level}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Ngày nộp</span>
                <span className="detail-value">
                  {new Date().toLocaleDateString()}
                </span>
              </div>
            </>
          )}
        </div>
      </div> */}

      {(skill === "listening" || skill === "reading") && (
        <div className="question-review">
          <h3>Comprehensive Review of Questions</h3>
          {getAllQuestions().map((question, index) => {
            const userAnswerObj = answers.find(
              (ans) =>
                ans.question_id === question.question_id &&
                ans.part === question.part
            );
            const userAnswer = userAnswerObj
              ? userAnswerObj.user_answer_raw
              : "No Response Provided";
            const isCorrect = userAnswer === question.correct_answer;

            return (
              <div
                key={`${question.part}_${question.question_id}`}
                className={`question-review-item ${
                  isCorrect ? "correct" : "incorrect"
                }`}>
                <h4>
                  Question {index + 1} (Section {question.part})
                </h4>
                <p>
                  {question.question_text || "No question content available"}
                </p>
                <div className="answer-details">
                  <p>
                    <strong>Your Answer:</strong> <span>{userAnswer}</span>
                  </p>
                  {!isCorrect && (
                    <p>
                      <strong>Correct Answer:</strong>{" "}
                      <span>{question.correct_answer}</span>
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {(skill === "writing" || skill === "speaking") && (
        <div className="submission-review">
          <h3>Your Submitted Work</h3>
          <p>
            Your submission is presently under evaluation by the academic board.
          </p>
          {Object.values(answers).map((answer) => (
            <div key={`part_${answer.part}`}>
              <h4>Section {answer.part}</h4>
              <p>
                <strong>Submitted Response:</strong>{" "}
                {skill === "writing"
                  ? answer.user_answer
                  : "Audio file successfully submitted"}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="result-actions">
        <button className="back-button" onClick={() => navigate("/practice")}>
          Return to Practice Module
        </button>
      </div>
    </div>
  );
};

export default PracticeResult;
