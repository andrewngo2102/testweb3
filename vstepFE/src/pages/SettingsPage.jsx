import React from 'react';
import '../assets/styles/Settings.css';

const Settings = () => {
  return (
    <div className="settings-container">
      <h2>Settings</h2>
      <div className="setting-section">
        <div className="setting-item">
          <a href="/otp" className="link">Create OTP</a>
          <span className="arrow">&gt;</span> {/* Sử dụng &gt; thay cho > */}
        </div>
        <div className="setting-item">
          <span className="icon"></span>
          <span></span>
          <span className="arrow">&gt;</span>
        </div>
        <div className="setting-item">
          <span className="icon"></span>
          <span></span>
          <span className="arrow">&gt;</span>
        </div>
        <div className="setting-item">
          <span className="icon"></span>
          <span></span>
          <span className="arrow">&gt;</span>
        </div>
        <div className="setting-item">
          <span className="icon"></span>
          <span></span>
          <span className="arrow">&gt;</span>
        </div>
        <div className="setting-item">
          <span className="icon"></span>
          <span></span>
          <span className="arrow">&gt;</span>
        </div>
      </div>
    </div>
  );
};

export default Settings;