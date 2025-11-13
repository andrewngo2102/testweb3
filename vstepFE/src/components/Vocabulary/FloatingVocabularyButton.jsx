import React, { useState } from "react";
import VocabularyForm from "./VocabularyForm";
import "../../assets/styles/FloatingVocabularyButton.css";

const FloatingVocabularyButton = () => {
  const [showForm, setShowForm] = useState(false);
  const isLoggedIn =
    !!localStorage.getItem("token") && !!localStorage.getItem("user_id");
  if (!isLoggedIn) return null;

  return (
    <>
      <button
        className="floating-vocab-btn"
        title="Quick Vocabulary Saving"
        onClick={() => setShowForm(true)}>
        <span role="img" aria-label="Vocabulary">
          📚
        </span>
        <span className="floating-vocab-btn-text">Save Vocabulary</span>
      </button>
      {showForm && (
        <div className="vocab-modal-overlay" onClick={() => setShowForm(false)}>
          <div
            className="vocab-modal-content"
            onClick={(e) => e.stopPropagation()}>
            <button
              className="vocab-modal-close"
              onClick={() => setShowForm(false)}>
              &times;
            </button>
            <VocabularyForm />
          </div>
        </div>
      )}
    </>
  );
};

export default FloatingVocabularyButton;
