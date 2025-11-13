import React, { useState, useEffect } from "react";
import "../../assets/styles/PracticeMaterialFormWeb2.css";
import ListeningSection from "../Section/ListeningSection";
import ReadingSection from "../Section/ReadingSection";
import WritingSection from "../Section/WritingSection";
import SpeakingSection from "../Section/SpeakingSection";
import practiceMaterialService from "../../services/practiceMaterialService";
import {
  validateParts,
  validateData,
  cleanData,
} from "../../utils/practiceMaterialUtils";

function PracticeMaterialFormWeb2({
  level,
  setLevel,
  listeningParts,
  setListeningParts,
  readingParts,
  setReadingParts,
  writingTasks,
  setWritingTasks,
  speakingTasks,
  setSpeakingTasks,
}) {
  const [activeTab, setActiveTab] = useState("listening");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [materialToSubmit, setMaterialToSubmit] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const MAX_LISTENING_PARTS = 3;
  const MAX_READING_PARTS = 4;
  const MAX_WRITING_PARTS = 2;
  const MAX_SPEAKING_PARTS = 3;

  const userId = localStorage.getItem("user_id") || "unknown";

  useEffect(() => {
    if (listeningParts.length === 0 && userId) {
      const initialListeningParts = Array.from(
        { length: MAX_LISTENING_PARTS },
        (_, index) => ({
          part: `L_PART${index + 1}`,
          audio_url: "",
          questions: [],
        })
      );
      setListeningParts(initialListeningParts);
    }
    if (readingParts.length === 0 && userId) {
      const initialReadingParts = Array.from(
        { length: MAX_READING_PARTS },
        (_, index) => ({
          part: `R_PART${index + 1}`,
          passage_id: `passage_${userId}_${index + 1}`,
          text: "",
          questions: [],
        })
      );
      setReadingParts(initialReadingParts);
    }
    if (writingTasks.length === 0) {
      const initialWritingTasks = Array.from(
        { length: MAX_WRITING_PARTS },
        (_, index) => ({
          task: `W_TASK${index + 1}`,
          prompt: "",
        })
      );
      setWritingTasks(initialWritingTasks);
    }
    if (speakingTasks.length === 0) {
      const initialSpeakingTasks = Array.from(
        { length: MAX_SPEAKING_PARTS },
        (_, index) => ({
          task: `S_TASK${index + 1}`,
          prompt: "",
        })
      );
      setSpeakingTasks(initialSpeakingTasks);
    }
  }, [
    userId,
    listeningParts.length,
    readingParts.length,
    writingTasks.length,
    speakingTasks.length,
    setListeningParts,
    setReadingParts,
    setWritingTasks,
    setSpeakingTasks,
  ]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);

    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("user_id");

    if (!token || !userId) {
      setSubmitError("Authentication error. Please log in again.");
      return;
    }

    const partsError = validateParts(
      listeningParts,
      readingParts,
      writingTasks,
      speakingTasks
    );
    if (partsError) {
      setSubmitError(partsError);
      return;
    }

    const dataError = validateData(
      listeningParts,
      readingParts,
      writingTasks,
      speakingTasks
    );
    if (dataError) {
      setSubmitError(dataError);
      return;
    }

    const signature = `submission_${userId}_${Date.now()}`;
    const materialData = {
      userID: userId,
      level,
      title,
      description,
      listening: listeningParts,
      reading: readingParts,
      writing: writingTasks,
      speaking: speakingTasks,
      attempt_count: 0,
      signature,
    };

    setMaterialToSubmit(cleanData(materialData));
    setShowConfirmModal(true);
  };

  const handleConfirmSubmit = async () => {
    setShowConfirmModal(false);
    setIsSubmitting(true);

    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("user_id");

    if (materialToSubmit && materialToSubmit.signature) {
      localStorage.setItem("submission_signature", materialToSubmit.signature);
    }

    try {
      await practiceMaterialService.submitPracticeMaterial(
        materialToSubmit,
        token,
        userId
      );
      setSubmitSuccess(true);
      window.scrollTo(0, 0);
    } catch (error) {
      setSubmitError(
        error.message || "Failed to submit practice material. Please try again."
      );
    } finally {
      setIsSubmitting(false);
      setMaterialToSubmit(null);
    }
  };

  const handleCancelSubmit = () => {
    setShowConfirmModal(false);
    setMaterialToSubmit(null);
  };

  return (
    <div className="practice-form-container">
      <div className="form-header">
        <h1>Practice Material Form</h1>
        <p>Submit your language practice materials</p>
      </div>

      {submitSuccess ? (
        <div className="success-message">
          <h3>Success!</h3>
          <p>Your practice material has been submitted successfully.</p>
          <button
            className="btn btn-success"
            onClick={() => setSubmitSuccess(false)}>
            Submit Another Material
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          {submitError && (
            <div className="error-message">
              <h3>Error!</h3>
              <p>{submitError}</p>
            </div>
          )}

          <div className="form-card">
            <div className="form-group">
              <label htmlFor="title">Title</label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                rows="3"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="level">Level</label>
              <select
                id="level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                required>
                <option value="B1">B1</option>
                <option value="B2">B2</option>
                <option value="C1">C1</option>
                <option value="C2">C2</option>
              </select>
            </div>

            <select
              className="skill-select-mobile"
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value)}>
              <option value="listening">Listening</option>
              <option value="reading">Reading</option>
              <option value="writing">Writing</option>
              <option value="speaking">Speaking</option>
            </select>

            <div className="tabs-container">
              <div className="tabs">
                <button
                  type="button"
                  className={activeTab === "listening" ? "active" : ""}
                  onClick={() => setActiveTab("listening")}>
                  Listening
                </button>
                <button
                  type="button"
                  className={activeTab === "reading" ? "active" : ""}
                  onClick={() => setActiveTab("reading")}>
                  Reading
                </button>
                <button
                  type="button"
                  className={activeTab === "writing" ? "active" : ""}
                  onClick={() => setActiveTab("writing")}>
                  Writing
                </button>
                <button
                  type="button"
                  className={activeTab === "speaking" ? "active" : ""}
                  onClick={() => setActiveTab("speaking")}>
                  Speaking
                </button>
              </div>

              <div className="tab-content">
                <div
                  className={`tab-pane ${
                    activeTab === "listening" ? "active" : ""
                  }`}>
                  <ListeningSection
                    listeningParts={listeningParts}
                    setListeningParts={setListeningParts}
                    maxParts={MAX_LISTENING_PARTS}
                  />
                </div>
                <div
                  className={`tab-pane ${
                    activeTab === "reading" ? "active" : ""
                  }`}>
                  <ReadingSection
                    readingParts={readingParts}
                    setReadingParts={setReadingParts}
                    maxParts={MAX_READING_PARTS}
                  />
                </div>
                <div
                  className={`tab-pane ${
                    activeTab === "writing" ? "active" : ""
                  }`}>
                  <WritingSection
                    writingTasks={writingTasks}
                    setWritingTasks={setWritingTasks}
                    maxParts={MAX_WRITING_PARTS}
                  />
                </div>
                <div
                  className={`tab-pane ${
                    activeTab === "speaking" ? "active" : ""
                  }`}>
                  <SpeakingSection
                    speakingTasks={speakingTasks}
                    setSpeakingTasks={setSpeakingTasks}
                    maxParts={MAX_SPEAKING_PARTS}
                  />
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}>
                {isSubmitting ? "Submitting..." : "Submit Practice Material"}
              </button>
            </div>
          </div>
        </form>
      )}

      {showConfirmModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="modal-title">Confirm Submission</h2>
            <p className="modal-message">
              Are you sure you want to submit this practice material?
            </p>
            <div className="modal-actions">
              <button
                className="modal-button modal-cancel"
                onClick={handleCancelSubmit}>
                Cancel
              </button>
              <button
                className="modal-button modal-confirm"
                onClick={handleConfirmSubmit}>
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PracticeMaterialFormWeb2;
