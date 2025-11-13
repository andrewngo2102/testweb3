// src/components/exam/ExamInstructions.jsx
import React from "react";
import { FaCheckCircle, FaArrowRight } from "react-icons/fa";
import "../../assets/styles/ExamPage.css";

const ExamInstructions = () => (
  <div className="exam-guide-box animated-zoom-in">
    <h2 className="exam-guide-title">🚀 Welcome to the Entry Test</h2>

    <div className="exam-step">
      <FaCheckCircle className="exam-icon" />
      <span>
        This test unlocks access to your Profile and Publishing tools.
      </span>
    </div>

    {/* <div className="exam-step">
      <FaInfoCircle className="exam-icon" />
      <span>
        You must score <strong>5 or more</strong> to pass.
      </span>
    </div> */}

    <div className="exam-step">
      <FaArrowRight className="exam-icon" />
      <span>
        If you score less than 5, you'll be redirected to{" "}
        <strong>practice modules</strong>.
      </span>
    </div>

    <div className="exam-step">
      <FaCheckCircle className="exam-icon" />
      <span>
        This is a one-time step to verify your readiness for{" "}
        <strong>Web3 publishing</strong>.
      </span>
    </div>
  </div>
);

export default ExamInstructions;
