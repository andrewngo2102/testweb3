// 📁 src/components/Profile/ProfileStats.jsx
import React, { useState, useEffect } from "react"; // ✅ Thêm useState, useEffect

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import { getLeaderboardByUser } from "../../services/leaderboardService";

const ProfileStats = ({ stats }) => {
  const {
    // avg_score,
    new_level,
    user_id,
    // skill_scores = {},
    tests = [],
  } = stats || {};
  const [rank, setRank] = useState(null);
  useEffect(() => {
    getLeaderboardByUser().then((data) => {
      if (data?.rank != null) setRank(data.rank);
    });
  }, [user_id]);

  const chartData =
    Array.isArray(tests) && tests.length > 0
      ? tests.map((t, index) => ({
          name: `Test ${index + 1}`,
          score: t.total_score || 0,
          level: t.new_level || "",
        }))
      : [{ name: "No tests", score: 0, level: "" }];
  // Lấy trình độ mới nhất từ bài test gần nhất
  const latestTest =
    Array.isArray(tests) && tests.length > 0 ? tests[tests.length - 1] : null;
  const latestLevel = latestTest ? latestTest.new_level : new_level;
  // const latestScore = latestTest ? latestTest.total_score : avg_score;

  return (
    <div className="bg-white shadow rounded-2xl p-6 space-y-4">
      <h2 className="text-xl font-semibold mb-2">📊 Statistics</h2>

      <div className="text-gray-700 space-y-1">
        {/* <p>
          🎯 Average Score:{" "}
          <span className="font-bold text-blue-600">
            {latestScore ?? "N/A"}
          </span>
        </p> */}
        <p>
          🏅 Current Level:{" "}
          <span className="font-bold text-green-600">
            {latestLevel || "Not determined"}
          </span>
        </p>
        <p>
          🥇 <strong>Rank:</strong>{" "}
          <span className="text-purple-600 font-bold">
            {rank !== null ? rank : "Loading"}
          </span>
        </p>
      </div>

      {chartData.length > 0 ? (
        <ResponsiveContainer width="100%" height={250}>
          <LineChart
            data={chartData}
            margin={{ top: 20, right: 30, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="score"
              stroke="#3b82f6"
              strokeWidth={3}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <p className="text-sm text-gray-500 italic">No tests yet.</p>
      )}
    </div>
  );
};

export default ProfileStats;
