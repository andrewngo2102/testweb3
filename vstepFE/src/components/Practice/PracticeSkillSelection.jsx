// import React, { useState } from "react";
import React from "react";
import { Link } from "react-router-dom";
import "../../assets/styles/practice.css";

const PracticeSkillSelection = () => {
  // const [showConfirm, setShowConfirm] = useState(false);

  // const handleUploadClick = () => {
  //   setShowConfirm(true);
  // };

  // const handleConfirm = () => {
  //   setShowConfirm(false);
  //   // Gọi hàm upload thực sự ở đây
  //   // uploadPractice();
  //   alert("Practice material uploaded!");
  // };

  // const handleCancel = () => {
  //   setShowConfirm(false);
  // };

  return (
    <div className="skill-selection">
      <h2>Select Practice Skill</h2>
      <div className="skill-cards">
        <Link to="/practice/listening" className="skill-card">
          <div className="skill-icon">🎧</div>
          <h3>Listening</h3>
          <p>Practice listening and understanding English</p>
        </Link>
        <Link to="/practice/reading" className="skill-card">
          <div className="skill-icon">📖</div>
          <h3>Reading</h3>
          <p>Practice reading comprehension in English</p>
        </Link>
        <Link to="/practice/writing" className="skill-card">
          <div className="skill-icon">✍️</div>
          <h3>Writing</h3>
          <p>Practice writing in English</p>
        </Link>
        <Link to="/practice/speaking" className="skill-card">
          <div className="skill-icon">🗣️</div>
          <h3>Speaking</h3>
          <p>Practice speaking English</p>
        </Link>
      </div>
      {/* <div style={{textAlign: 'center', marginTop: 32}}>
        <button className="practice-upload-btn" onClick={handleUploadClick}>Upload Practice Material</button>
      </div>
      {showConfirm && (
        <div className="practice-modal-overlay">
          <div className="practice-modal-content">
            <h3>Confirm Upload</h3>
            <p>Are you sure you want to upload this practice material?</p>
            <div className="practice-modal-actions">
              <button className="practice-confirm-btn" onClick={handleConfirm}>Confirm</button>
              <button className="practice-cancel-btn" onClick={handleCancel}>Cancel</button>
            </div>
          </div>
        </div>
      )} */}
    </div>
  );
};

export default PracticeSkillSelection;
