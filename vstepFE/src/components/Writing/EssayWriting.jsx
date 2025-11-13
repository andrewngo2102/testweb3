import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

import writingService from "../../services/writingService";
import "../../assets/styles/writing.css";

const EssayWriting = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [topic, setTopic] = useState(null);
  const [essay, setEssay] = useState("");
  const [wordCount, setWordCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (location.state?.topic) {
      setTopic(location.state.topic);
    } else {
      navigate("/writing/topic");
    }
  }, [location, navigate]);

  useEffect(() => {
    const plainText = essay.replace(/<[^>]+>/g, "").trim();
    const words = plainText ? plainText.split(/\s+/) : [];
    const count = words.length;
    setWordCount(count);

    if (count < 250) {
      setFeedback(`Too short! Minimum 250 words required. (${count} words)`);
    } else if (count > 300) {
      setFeedback(`Too long! Please stay under 300 words. (${count} words)`);
    } else {
      setFeedback("✅ Word count is within the ideal range.");
    }
  }, [essay]);

  const handleSubmit = async () => {
    if (wordCount < 250 || wordCount > 300) {
      setError("Word count must be between 250 and 300 words.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const essayData = {
        user_id: localStorage.getItem("user_id"),
        topic_id: topic._id || topic.topic_id,
        written_essay: essay,
      };
      console.log("📤 Essay data:", JSON.stringify(essayData, null, 2));
      await writingService.saveEssay(essayData);
      navigate("/writing/list");
    } catch (err) {
      setError("Failed to save essay. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!topic) return null;

  return (
    <article className="essay-writing-container">
      <h1>Write Your Essay</h1>
      <section className="essay-card" aria-label="Essay Writing Section">
        <header className="topic-info">
          <h2>{topic.title}</h2>
          <p>{topic.description}</p>
        </header>

        <div className="editor-container">
          <ReactQuill
            value={essay}
            onChange={setEssay}
            placeholder="Start writing your essay..."
            modules={{
              toolbar: [
                [{ header: [1, 2, false] }],
                ["bold", "italic", "underline"],
                [{ list: "ordered" }, { list: "bullet" }],
                ["clean"],
              ],
            }}
            aria-label="Essay Input"
          />
        </div>

        <div className="word-count">
          <p>
            <strong>Word count:</strong> {wordCount}
          </p>
          <p
            style={{
              color: wordCount < 250 || wordCount > 300 ? "crimson" : "green",
            }}>
            {feedback}
          </p>
        </div>

        {error && <p className="error-message">{error}</p>}

        <div className="button-group">
          <button
            className="cancel-button"
            onClick={() => navigate("/writing/topic")}>
            Cancel
          </button>
          <button
            className="submit-button"
            onClick={handleSubmit}
            disabled={loading || wordCount < 250 || wordCount > 300}>
            {loading ? "Submitting..." : "Submit Essay"}
          </button>
        </div>
      </section>
    </article>
  );
};

export default EssayWriting;
