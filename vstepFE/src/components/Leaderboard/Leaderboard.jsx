import React, { useState, useEffect, useCallback, useRef } from "react";
import { FaFire, FaMedal, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import leaderboardService from "../../services/leaderboardService";
import "../../assets/styles/Leaderboard.css";

const Leaderboard = () => {
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 10;
  const [allData, setAllData] = useState([]);
  const rowRefs = useRef([]);

  const fetchLeaderboardData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await leaderboardService.getLeaderboard();
      console.log("Dữ liệu từ API:", data);
      const rankedData = data
        .sort((a, b) => (b.leaderboard_score ?? 0) - (a.leaderboard_score ?? 0))
        .map((user, index) => ({ ...user, rank: index + 1 }));
      // console.log('Dữ liệu sau khi xếp hạng:', rankedData);
      setAllData(rankedData);
      setLeaderboardData(
        rankedData.slice(
          (currentPage - 1) * itemsPerPage,
          currentPage * itemsPerPage
        )
      );
      setTotalPages(Math.ceil(rankedData.length / itemsPerPage));
      setError(null);
    } catch (err) {
      setError("Failed to fetch leaderboard data. Please try again later.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage]);

  const handlePageChange = (newPage) => {
    if (!allData || !Array.isArray(allData)) return;
    setCurrentPage(newPage);
    setLeaderboardData(
      allData.slice((newPage - 1) * itemsPerPage, newPage * itemsPerPage)
    );
  };

  useEffect(() => {
    fetchLeaderboardData();
  }, [fetchLeaderboardData]);

  const handleScroll = () => {
    rowRefs.current.forEach((row) => {
      if (row) {
        const rect = row.getBoundingClientRect();
        if (rect.top >= 0 && rect.bottom <= window.innerHeight) {
          row.classList.add("highlight");
        } else {
          row.classList.remove("highlight");
        }
      }
    });
  };

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const currentUser = localStorage.getItem("user_id");
  if (currentUser) {
    const currentUserData = allData.find(
      (user) => user.user_id === currentUser
    );
    console.log("Current user data:", currentUserData);
  }

  const getRankIcon = (rank) => {
    let rankClass;
    if (rank <= 3) {
      rankClass = `rank-${rank}`;
    } else if (rank <= 10) {
      rankClass = "rank-mid-tier";
    } else {
      rankClass = "rank-number";
    }
    return <div className={`rank-container ${rankClass}`}>{rank}</div>;
  };

  const getStreakIcon = (currentStreak) => {
    if (currentStreak >= 3) {
      return <FaFire className="streak-icon" />;
    }
    return null;
  };

  if (loading) {
    return <div className="leaderboard-loading">Loading leaderboard...</div>;
  }

  if (error) {
    return (
      <div className="leaderboard-error">
        <p>{error}</p>
        <button onClick={fetchLeaderboardData} className="retry-button">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="leaderboard-container">
      <h2 className="leaderboard-title">
        <FaMedal className="title-icon" /> Leaderboard
      </h2>

      <div className="leaderboard-table">
        <div className="leaderboard-header">
          <div className="header-rank">Rank</div>
          <div className="header-user">User</div>
          <div className="header-score">Score</div>
          <div className="header-streak">Streak</div>
        </div>

        {leaderboardData.length > 0 && Array.isArray(leaderboardData) ? (
          leaderboardData.map((user, index) => (
            <div
              key={user._id}
              className="leaderboard-row"
              ref={(el) => (rowRefs.current[index] = el)}>
              <div className="cell-rank">{getRankIcon(user.rank)}</div>
              <div className="cell-user">
                <div className="user-info">
                  <span className="username">{user.user_id}</span>
                </div>
              </div>
              <div className="cell-score">
                {(user.leaderboard_score ?? 0).toFixed(1)}
              </div>
              <div className="cell-streak">
                {getStreakIcon(user.current_streak)}
                <span>{user.current_streak ?? 0} weeks</span>
              </div>
            </div>
          ))
        ) : (
          <div className="no-data">No leaderboard data available</div>
        )}
      </div>

      <div className="pagination">
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1 || totalPages <= 1}
          className="pagination-button"
          title={totalPages <= 1 ? "Không có trang trước" : ""}>
          <FaChevronLeft className="pagination-icon" />
        </button>
        <div className="page-numbers">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => handlePageChange(page)}
              disabled={totalPages <= 1}
              className={`page-button ${currentPage === page ? "active" : ""} ${
                totalPages <= 1 ? "disabled" : ""
              }`}
              title={totalPages <= 1 ? "Chỉ có 1 trang" : ""}>
              {page}
            </button>
          ))}
        </div>
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages || totalPages <= 1}
          className="pagination-button"
          title={totalPages <= 1 ? "Không có trang sau" : ""}>
          <FaChevronRight className="pagination-icon" />
        </button>
      </div>
    </div>
  );
};

export default Leaderboard;
