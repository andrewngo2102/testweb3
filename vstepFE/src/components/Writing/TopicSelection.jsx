import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import writingService from "../../services/writingService";
import "../../assets/styles/writing.css";

const TopicSelection = () => {
  const [topic, setTopic] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTopic = async () => {
      try {
        const data = await writingService.getRandomTopic();
        setTopic(data);
      } catch (err) {
        console.error("Failed to retrieve topic:", err);
        setError(
          "We regret to inform you that the topic could not be retrieved. Please try again later."
        );
      }
    };

    fetchTopic();
  }, []);

  const handleStart = () => {
    if (topic) {
      navigate("/writing/essay", { state: { topic } });
    }
  };

  if (error) {
    return (
      <div className="topic-selection-container">
        <p className="error-message">{error}</p>
      </div>
    );
  }

  if (!topic) return null;

  return (
    <div className="topic-selection-container">
      <div className="topic-card">
        <h2 className="topic-title">{topic.title}</h2>
        <p className="topic-description">{topic.description}</p>
        <button className="start-writing-button" onClick={handleStart}>
          Commence Composition
        </button>
      </div>
    </div>
  );
};

export default TopicSelection;
