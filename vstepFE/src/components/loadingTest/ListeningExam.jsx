import React from "react";
import "../../assets/styles/ListeningTest.css";

const ListeningTest = ({ data, userAnswers, setUserAnswers }) => {
  const handleAnswerChange = (questionId, value) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  return (
    <div>
      <h2 className="section-title">🎧 Listening Test</h2>
      {data.instructions && (
        <p className="section-instructions mb-4">{data.instructions}</p>
      )}

      {data.audio_url && (
        <audio
          controls
          src={data.audio_url}
          className="w-full rounded-lg border border-gray-300 shadow-sm"
        />
      )}

      {data.questions.map((question, index) => {
        const uniqueId = `${question.question_id}-${index}`;
        return (
          <div
            key={uniqueId}
            className="question-block mb-6 p-4 border rounded-md shadow-sm"
          >
            <p className="font-medium mb-2">
              <span>{index + 1}.</span> {question.question_text}
            </p>

            {question.options.map((option, oIndex) => {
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
  );
};

export default ListeningTest;