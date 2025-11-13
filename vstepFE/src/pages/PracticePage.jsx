import React from 'react';
import { Routes, Route } from 'react-router-dom';
import PracticeSkillSelection from '../components/Practice/PracticeSkillSelection';
import PracticeList from '../components/Practice/PracticeList';
import PracticeDetail from '../components/Practice/PracticeDetail';
import PracticeResult from '../components/Practice/PracticeResult';
import '../assets/styles/practice.css';

const PracticePage = () => {
  return (
    <div className="practice-container">
      <Routes>
        <Route index element={<PracticeSkillSelection />} />
        <Route path=":skill" element={<PracticeList />} />
        <Route path=":skill/detail/:materialId" element={<PracticeDetail />} />
        <Route path=":skill/result/:materialId" element={<PracticeResult />} />
      </Routes>
    </div>
  );
};

export default PracticePage;