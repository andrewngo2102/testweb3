// src/pages/LeaderboardPage.jsx
import React from 'react';
import Leaderboard from '../components/Leaderboard/Leaderboard.jsx';
import ResetCountdown from '../components/Leaderboard/ResetCountdown.jsx';

const LeaderboardPage = () => {
  return (
    <div>
      <ResetCountdown />
      <Leaderboard />
    </div>
  );
};

export default LeaderboardPage;