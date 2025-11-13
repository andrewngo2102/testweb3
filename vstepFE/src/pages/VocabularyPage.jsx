import React, { useEffect, useState } from "react";
import vocabularyService from "../services/vocabularyService";
import "../assets/styles/VocabularyPage.css";

const CollapsibleCard = ({ entry, onDelete, index }) => {
  const [open, setOpen] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleDelete = () => {
    setShowDeleteModal(true);
  };

 return (
    <div className="vocab-card">
      <span className="vocab-index">{index + 1}.</span>
      <div
        className="vocab-word-row"
        style={{ cursor: "pointer" }}
        onClick={() => setOpen((o) => !o)}>
        <span className="vocab-word">{entry.word}</span>
        {entry.partOfSpeech && (
          <span className="vocab-pos">{entry.partOfSpeech}</span>
        )}
        <span style={{ marginLeft: "auto", color: "#2563eb", fontWeight: 500 }}>
          {open ? "▲" : "▼"}
        </span>
      </div>
      {open && (
        <div className="vocab-details">
          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <button
              className="vocab-btn-delete"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete();
              }}>
              Remove
            </button>
          </div>
          {entry.translation && (
            <div className="vocab-translation">
              Translation:{" "}
              <span className="font-medium">{entry.translation}</span>
            </div>
          )}
          {entry.exampleSentences && entry.exampleSentences.length > 0 && (
            <div className="vocab-examples">
              <div className="vocab-examples-title">
                Illustrative Sentences:
              </div>
              <ul className="vocab-examples-list">
                {entry.exampleSentences.map((ex, i) => (
                  <li key={i}>{ex}</li>
                ))}
              </ul>
            </div>
          )}
          {entry.family_word && entry.family_word.length > 0 && (
            <div className="vocab-examples">
              <div className="vocab-examples-title">Lexical Relatives:</div>
              <ul className="vocab-examples-list">
                {entry.family_word.map((fw, i) => (
                  <li key={i}>
                    {fw.word}{" "}
                    {fw.partOfSpeech && (
                      <span className="vocab-pos">{fw.partOfSpeech}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {entry.synonyms && entry.synonyms.length > 0 && (
            <div className="vocab-examples">
              <div className="vocab-examples-title">Synonymous Terms:</div>
              <ul className="vocab-examples-list">
                {entry.synonyms.map((fw, i) => (
                  <li key={i}>
                    {fw.word}{" "}
                    {fw.partOfSpeech && (
                      <span className="vocab-pos">{fw.partOfSpeech}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {entry.antonyms && entry.antonyms.length > 0 && (
            <div className="vocab-examples">
              <div className="vocab-examples-title">
                Antithetical Expressions:
              </div>
              <ul className="vocab-examples-list">
                  {entry.antonyms.map((fw, i) => (
                  <li key={i}>
                    {fw.word}{" "}
                    {fw.partOfSpeech && (
                      <span className="vocab-pos">{fw.partOfSpeech}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="vocab-modal-overlay">
          <div className="vocab-modal">
            <div className="vocab-modal-header">
              <h3>Confirm Elimination of Vocabulary Entry</h3>
              <button
                className="vocab-modal-close"
                onClick={() => setShowDeleteModal(false)}>
                &times;
              </button>
            </div>
            <div className="vocab-modal-body">
              Are you quite certain you wish to expunge the word "{entry.word}"
              from your personal lexicon?
            </div>
            <div className="vocab-modal-footer">
              <button
                className="vocab-btn-cancel"
                onClick={() => setShowDeleteModal(false)}>
                Cancel
              </button>
              <button className="vocab-btn-delete" onClick={onDelete}>
                Confirm Deletion
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const VocabularyPage = () => {
  const [vocab, setVocab] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchVocab = async () => {
      try {
        const userId = localStorage.getItem("user_id");
        if (!userId) {
          setError("You need to log in to view your saved vocabulary.");
          setLoading(false);
          return;
        }
        const data = await vocabularyService.getUserVocabulary(userId);
        setVocab(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchVocab();
  }, []);

  const handleDelete = async (index) => {
    if (!vocab || !vocab.word || !vocab.word[index]) return;
    setSaving(true);
    try {
      // Get the word to delete
      const wordToDelete = vocab.word[index];
      const userID = localStorage.getItem("user_id");

      // Delete vocabulary using BE schema
      await vocabularyService.deleteVocabulary(userID, wordToDelete.word);

      // Refresh the vocabulary list
      const updatedData = await vocabularyService.getUserVocabulary(userID);
      setVocab(updatedData);
    } catch (err) {
      alert("Error deleting word: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Khi render CollapsibleCard:
  

    // Khi không có từ vựng:
    if (loading)
      return <div className="vocab-loading-message">Loading vocabulary...</div>;
    if (error)
      return <div className="vocab-error-message">{error}</div>;
    if (!vocab || !vocab.word || vocab.word.length === 0) {
      return (
        <div className="vocab-empty-message">
          You haven't saved any vocabulary yet.
        </div>
      );
    }

  return (
    <div className="vocab-page-container">
      <h1 className="vocab-title">Saved Vocabulary</h1>
      {saving && (
        <div className="text-blue-600 mb-2">Saving changes...</div>
      )}
      <div className="vocab-list">
        {vocab.word.map((entry, idx) => (
          <CollapsibleCard
            key={idx}
            entry={entry}
            index={idx}
            onDelete={() => handleDelete(idx)}
          />
        ))}
      </div>
    </div>
  );
};

export default VocabularyPage;