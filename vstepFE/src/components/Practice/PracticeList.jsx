import React, { useState, useEffect, useCallback, useContext } from "react";
import { useNavigate, useParams } from "react-router-dom";
import practiceService from "../../services/practiceService";
import { AuthContext } from "../../context/AuthContext";
import "../../assets/styles/practice.css";

const PracticeList = () => {
  const { skill } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ✅ Thêm state để lưu attempts
  const [attempts, setAttempts] = useState({
    remaining_attempts: 0,
    last_reset_time: null,
    card_exists: false,
  });

  // ✅ Lấy danh sách materials
  const fetchMaterials = useCallback(async () => {
    if (!user?.user_id) {
      setError("Please login to view practice materials.");
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const data = await practiceService.getPracticeMaterials(
        user.user_id,
        skill
      );
      setMaterials(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [skill, user]);

  // ✅ Lấy số lượt làm bài còn lại
  useEffect(() => {
    const fetchAttempts = async () => {
      if (!user?.user_id) return;
      try {
        const res = await practiceService.getUserAttempts(user.user_id);
        // console.log("👉 Kết quả getUserAttempts:", res);
        setAttempts(res); // ✅ Gán kết quả vào state
      } catch (error) {
        console.error("❌ Lỗi khi gọi getUserAttempts:", error.message);
      }
    };

    fetchAttempts();
  }, [user]);

  // ✅ Gọi API materials
  useEffect(() => {
    fetchMaterials();
  }, [fetchMaterials]);

  const handleMaterialClick = (material) => {
    if (!user?.user_id) {
      setError("Please login to do practice.");
      return;
    }

    // ✅ Dùng `attempts.remaining_attempts` thay vì user context
    if ((attempts.remaining_attempts ?? 0) <= 0) {
      setError(
        "You have run out of attempts. Please purchase more to continue."
      );
      return;
    }

    if (materials.some((m) => m._id === material._id)) {
      navigate(`/practice/${skill}/detail/${material.material_id}`);
    } else {
      setError(
        `Material not found: ${material.material_id}. Please refresh the page or check your level.`
      );
    }
  };

  if (loading) {
    return <div className="loading">Loading in progress. Please wait...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="practice-list">
      <h2>Practice Materials {skill}</h2>

      <div className="materials-grid">
        {materials.length > 0 ? (
          materials.map((material) => (
            <div
              key={material._id}
              className={`material-card ${
                attempts.remaining_attempts <= 0 ? "locked" : ""
              }`}
              onClick={() => handleMaterialClick(material)}>
              <h3>{material.material_id}</h3>
              <p>Level: {material.level}</p>
              <div className="material-info">
                <span>Parts: {material[skill]?.length || 0}</span>
              </div>
              {attempts.remaining_attempts <= 0 && (
                <div className="locked-badge">
                  <i className="fas fa-lock"></i> Locked
                </div>
              )}
            </div>
          ))
        ) : (
          <p>No practice materials available for this skill.</p>
        )}
      </div>
    </div>
  );
};

export default PracticeList;
