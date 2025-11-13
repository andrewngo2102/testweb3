import React from "react";
import "../../assets/styles/ReadingTest.css";

const ReadingTest = ({ data, userAnswers, setUserAnswers }) => {
  const handleAnswerChange = (questionId, value) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  return (
    <div>
      <h2 className="section-title">📖 Reading Test</h2>
      {data.instructions && (
        <p className="section-instructions mb-4">{data.instructions}</p>
      )}

      {data.passages.map((passage, index) => (
        <div key={passage.passage_id} className="reading-container">
          <div className="passage-container">
            <h3>Passage {index + 1}</h3>
            <div className="text-justify whitespace-pre-line">
              {passage.question_text}
            </div>
          </div>

          <div className="questions-container">
            {passage.questions.map((question, qIndex) => {
              const uniqueId = `${question.question_id}-${index}-${qIndex}`;

              return (
                <div key={uniqueId} className="question-block">
                  <p className="font-medium mb-2">
                    <span>{qIndex + 1}.</span> {question.question_text}
                  </p>

                  {question.question_type === "multiple_choice" &&
                    question.options.map((option, oIndex) => {
                      const inputId = `${uniqueId}-option-${oIndex}`;
                      return (
                        <label
                          key={inputId}
                          htmlFor={inputId}
                          className="option-label flex items-center mb-1"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            cursor: "pointer",
                            width: "100%",
                            gap: "0.5rem",
                          }}
                        >
                          <input
                            type="radio"
                            id={inputId}
                            name={uniqueId}
                            value={option}
                            checked={userAnswers[uniqueId] === option}
                            onChange={() => handleAnswerChange(uniqueId, option)}
                            className="mr-2"
                            style={{ marginRight: 8 }}
                          />
                          <span>
                            <strong>{String.fromCharCode(65 + oIndex)}.</strong> {option}
                          </span>
                        </label>
                      );
                    })}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ReadingTest;