import React, { useState, useEffect, useContext, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import practiceService from "../../services/practiceService";
import { AuthContext } from "../../context/AuthContext";
import "../../assets/styles/practice.css";
import SpeakingPractice from "./SpeakingPractice";

const PracticeDetail = () => {
  const { skill, materialId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [material, setMaterial] = useState(null);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(30 * 60);

  const getSections = useCallback(() => {
    if (!material || !material[skill]) {
      return [];
    }
    const sections = Array.isArray(material[skill]) ? material[skill] : [];
    const processedSections = [];
    const seenParts = new Set();

    sections.forEach((section, index) => {
      if (!section || typeof section !== "object") {
        const part = `Part ${index + 1}`;
        if (!seenParts.has(part)) {
          seenParts.add(part);
          processedSections.push({
            part,
            questions: [],
            audio_file: "",
            text: "",
            prompt: "",
          });
        }
        return;
      }
      const part = section.part || `Part ${index + 1}`;
      if (!seenParts.has(part)) {
        seenParts.add(part);
        processedSections.push({
          part,
          questions: Array.isArray(section.questions) ? section.questions : [],
          audio_file: section.audio_file || "",
          text: section.text || "",
          prompt: section.prompt || "",
        });
      }
    });

    return processedSections;
  }, [material, skill]);

  const handleSubmit = useCallback(async () => {
    if (!user?.user_id) {
      setError("Please log in to submit your work.");
      return;
    }
    try {
      const sections = getSections();

      const userAnswers = [];

      if (skill === "writing") {
        const writingAnswers = sections.map((section, sectionIndex) => {
          const answerKey = `part_${sectionIndex + 1}`;
          return {
            prompt: section.prompt || "Default prompt",
            user_answer: answers[answerKey]?.user_answer || "",
          };
        });
        userAnswers.push(...writingAnswers);
      } else if (skill === "speaking") {
        const speakingAnswers = sections.map((section, sectionIndex) => {
          const answerKey = `part_${sectionIndex + 1}`;
          const question = section.questions?.[0] || {};

          const question_id =
            question.question_id || `speaking_q_${sectionIndex + 1}`;

          const prompt =
            question.prompt || question.question_text || section.prompt;

          if (!prompt) {
            throw new Error(
              `Prompt is missing for speaking section ${sectionIndex + 1}`
            );
          }

          const user_audio = answers?.[answerKey]?.user_audio || "";

          return {
            question_id,
            prompt,
            user_audio,
          };
        });

        userAnswers.push(...speakingAnswers);
      } else {
        sections.forEach((section, sectionIndex) => {
          section.questions.forEach((question) => {
            const answerKey = `${section.part}_${question.question_id}`;
            const raw = answers[answerKey]?.user_answer || "";
            const letter = raw.trim().charAt(0).toUpperCase();

            userAnswers.push({
              part: sectionIndex + 1,
              question_id: question.question_id,
              user_answer: letter,
              user_answer_raw: answers[answerKey]?.user_answer || "",
            });
          });
        });
      }

      const totalQuestions = sections.flatMap(
        (section) => section.questions
      ).length;
      if (
        (skill === "listening" || skill === "reading") &&
        userAnswers.length !== totalQuestions
      ) {
        throw new Error(
          `The number of answers (${userAnswers.length}) does not match the number of questions (${totalQuestions})`
        );
      }

      let response;
      // eslint-disable-next-line no-unused-vars
      response = await practiceService.submitPractice(
        user.user_id,
        material.material_id,
        userAnswers,
        skill
      );

      const totalResult = await practiceService.calculateTotalScore(
        user.user_id,
        material.material_id
      );

      navigate(`/practice/${skill}/result/${materialId}`, {
        state: { result: totalResult.data, answers: userAnswers, material },
      });
    } catch (err) {
      setError(
        `Unable to submit: ${err.message}. Please check again or contact the admin.`
      );
    }
  }, [user, skill, answers, material, navigate, materialId, getSections]);

  useEffect(() => {
    const fetchMaterial = async () => {
      try {
        setLoading(true);
        const response = await practiceService.getPracticeMaterialDetail(
          materialId
        );
        if (response.data) {
          setMaterial(response.data);
        } else {
          setError("Practice material data not found.");
        }
      } catch (err) {
        setError(`Unable to load data from the server: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };
    fetchMaterial();
  }, [materialId, user?.level]);

  useEffect(() => {
    setCurrentSectionIndex(0);
  }, [material]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [handleSubmit]);

  const handleAnswerSelect = (part, questionId, answer) => {
    setAnswers((prev) => ({
      ...prev,
      [`${part}_${questionId}`]: {
        part,
        question_id: questionId,
        user_answer: answer,
      },
    }));
  };

  const handleWritingSpeakingInput = (part, answer) => {
    setAnswers((prev) => ({
      ...prev,
      [`part_${part}`]: {
        part: `part_${part}`,
        [skill === "writing" ? "user_answer" : "user_audio"]: answer,
      },
    }));
  };

  const handleSectionChange = (newIndex) => {
    setCurrentSectionIndex(newIndex);
  };

  if (loading)
    return (
      <div className="loading">
        The requested content is presently being summoned. Kindly await its
        emergence.
      </div>
    );
  if (error)
    return (
      <div className="error">
        A most regrettable occurrence has transpired: {error}
      </div>
    );
  if (!material)
    return (
      <div className="error">
        The requested scholarly material could not be discerned within the
        archives.
      </div>
    );

  const sections = getSections();
  const currentSection = sections[currentSectionIndex] || {};

  if (sections.length === 0) {
    return (
      <div className="error">
        Verily, no sections are presently associated with the esteemed
        discipline of "{skill}". Pray consult the custodians of the archive.
      </div>
    );
  }

  return (
    <div className="practice-detail">
      <div className="practice-header">
        <h2>{skill.charAt(0).toUpperCase() + skill.slice(1)} Practice</h2>
        <div className="practice-info">
          <span>Level: {material.level || "N/A"}</span>
          <span>
            Time Remaining in This Intellectual Endeavour:{" "}
            {Math.floor(timeLeft / 60)}:
            {(timeLeft % 60).toString().padStart(2, "0")}
          </span>
        </div>
      </div>

      {skill === "reading" && currentSection.text && (
        <div className="reading-content">{currentSection.text}</div>
      )}

      {skill === "listening" && currentSection.audio_file && (
        <div className="audio-player">
          <audio controls src={currentSection.audio_file}>
            Your browser does not support the audio element.
          </audio>
        </div>
      )}

      <div className="section-container">
        {skill !== "speaking" && <h3>Part {currentSectionIndex + 1}</h3>}
        {(skill === "listening" || skill === "reading") &&
        currentSection.questions ? (
          currentSection.questions.map((question) => (
            <div key={question.question_id} className="question-container">
              <p className="question-text">
                {question.question_text || "No question available"}
              </p>
              <div className="options-container">
                {(question.options || []).map((option, index) => (
                  <label
                    key={index}
                    className={`option-label ${
                      answers[`${currentSection.part}_${question.question_id}`]
                        ?.user_answer === option
                        ? "selected"
                        : ""
                    }`}>
                    <input
                      type="radio"
                      name={`question-${question.question_id}`}
                      value={option}
                      checked={
                        answers[
                          `${currentSection.part}_${question.question_id}`
                        ]?.user_answer === option
                      }
                      onChange={() =>
                        handleAnswerSelect(
                          currentSection.part || "N/A",
                          question.question_id,
                          option
                        )
                      }
                    />
                    {option}
                  </label>
                ))}
              </div>
            </div>
          ))
        ) : skill === "speaking" ? (
          <SpeakingPractice
            currentSection={currentSection}
            currentSectionIndex={currentSectionIndex}
            setCurrentSectionIndex={setCurrentSectionIndex}
            answers={answers}
            setAnswers={setAnswers}
            handleSubmit={handleSubmit}
            timeLeft={timeLeft}
            sections={sections}
          />
        ) : (
          <div>
            <p>
              Prompt for Intellectual Composition:{" "}
              {currentSection.prompt || "Alas, no prompt was bestowed."}
            </p>
            {skill === "writing" ? (
              <textarea
                className="writing-input"
                value={
                  answers[`part_${currentSectionIndex + 1}`]?.user_answer || ""
                }
                onChange={(e) =>
                  handleWritingSpeakingInput(
                    currentSectionIndex + 1,
                    e.target.value
                  )
                }
              />
            ) : (
              <input
                type="file"
                accept="audio/*"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      handleWritingSpeakingInput(
                        currentSection.part || "N/A",
                        reader.result
                      );
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
            )}
          </div>
        )}
      </div>

      {skill !== "speaking" && (
        <div className="practice-footer">
          <div className="navigation-buttons">
            <button
              onClick={() =>
                handleSectionChange(Math.max(0, currentSectionIndex - 1))
              }
              disabled={currentSectionIndex === 0}>
              Previous
            </button>
            <button
              onClick={() =>
                handleSectionChange(
                  Math.min(sections.length - 1, currentSectionIndex + 1)
                )
              }
              disabled={currentSectionIndex === sections.length - 1}>
              Next
            </button>
          </div>
          <button className="submit-button" onClick={handleSubmit}>
            Submit
          </button>
        </div>
      )}
    </div>
  );
};

export default PracticeDetail;
