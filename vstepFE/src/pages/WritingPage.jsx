import React from "react";
import { Routes, Route, Link, useLocation, Navigate } from "react-router-dom";
import TopicSelection from "../components/Writing/TopicSelection";
import EssayWriting from "../components/Writing/EssayWriting";
import EssayList from "../components/Writing/EssayList";
import EssayDetail from "../components/Writing/EssayDetail";
import "../assets/styles/writing.css";

const WritingPage = () => {
  const location = useLocation();
  const activePath = location.pathname;

  return (
    <div className="writing-page">
      <nav className="writing-nav">
        <Link
          to="/writing/topic"
          className={`nav-item${
            activePath.includes("/writing/topic") ? " active" : ""
          }`}>
          Commence Essay
        </Link>
        <Link
          to="/writing/list"
          className={`nav-item${
            activePath.includes("/writing/list") ? " active" : ""
          }`}>
          Your Essay Histories
        </Link>
      </nav>

      <div className="writing-content">
        <Routes>
          <Route path="/topic" element={<TopicSelection />} />
          <Route path="/essay" element={<EssayWriting />} />
          <Route path="/list" element={<EssayList />} />
          <Route path="/detail/:id" element={<EssayDetail />} />
          <Route path="*" element={<Navigate to="/writing/topic" replace />} />
        </Routes>
      </div>
    </div>
  );
};

export default WritingPage;
