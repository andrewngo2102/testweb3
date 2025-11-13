import React from "react";
import { useNavigate } from "react-router-dom";
import "../../assets/styles/Notification.css";

const MatchingNotification = ({ notification }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (notification.redirectTo) {
      navigate(notification.redirectTo);
    } else if (notification.type === "elite") {
      navigate("/become-elite");
    } else if (notification.type === "matching") {
      navigate("/matching");
    }
  };

  return (
    <div className={`notification-item ${!notification.is_read ? "unread" : "read"}`}>
      {notification?.type === "elite" && (
        <div className="notification-content" onClick={handleClick} style={{ cursor: "pointer" }}>
          <h3 className="notification-title">🎉 {notification.title}</h3>
          <p className="notification-text">{notification.message}</p>
          {notification.time && <p className="notification-time">{notification.time}</p>}
        </div>
      )}
      {notification?.type === "matching" && (
        <div className="notification-content" onClick={handleClick} style={{ cursor: "pointer" }}>
          <h3 className="notification-title">🎉 {notification.title}</h3>
          <p className="notification-text">{notification.message}</p>
          {notification.time && <p className="notification-time">{notification.time}</p>}
        </div>
      )}
      {notification?.type === "elite_revoked" && (
        <div className="notification-content elite-revoked">
          <h4 className="elite-revoked-title">Thông báo quan trọng!</h4>
          <p className="elite-revoked-text">{notification.message}</p>
        </div>
      )}
      {notification && notification?.type !== "elite" && notification?.type !== "matching" && notification?.type !== "elite_revoked" && (
        <div className="notification-content">
          <h3 className="notification-title">{notification.title || "Thông báo"}</h3>
          <p className="notification-text">{notification.message || "Không có nội dung"}</p>
          {notification.time && <p className="notification-time">{notification.time}</p>}
        </div>
      )}
    </div>
  );
};

export default MatchingNotification;