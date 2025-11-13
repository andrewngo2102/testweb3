// /src/components/Writing/EssayDetailModal.jsx
import React from "react";
import "../../assets/styles/EssayModal.css";

const EssayDetailModal = ({ essay, onClose }) => {
  if (!essay) return null;

  const getReactionEmoji = (type) => {
    const emojis = {
      like: "👍",
      love: "❤️",
      wow: "😮",
      angry: "😠",
      haha: "😂",
      sad: "😢",
    };
    return emojis[type] || "";
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-container"
        onClick={
          (e) => e.stopPropagation() /* chặn đóng khi click trong modal */
        }>
        <button className="modal-close" onClick={onClose}>
          &times;
        </button>

        <h2 className="modal-title">
          {essay.topic_title || essay.topic?.title}
        </h2>

        <div
          className="modal-body"
          dangerouslySetInnerHTML={{ __html: essay.written_essay }}
        />

        {essay.reactions && (
          <div className="modal-reactions">
            {Object.entries(essay.reactions).map(
              ([type, count]) =>
                count > 0 && (
                  <div key={type} className="reaction-item">
                    {getReactionEmoji(type)} {count}
                  </div>
                )
            )}
          </div>
        )}

        <div className="modal-footer">
          Score: <strong>{essay.total_score ?? "N/A"}/10</strong>
        </div>
      </div>
    </div>
  );
};

export default EssayDetailModal;
