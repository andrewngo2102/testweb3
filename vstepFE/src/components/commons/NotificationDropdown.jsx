import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaBell } from "react-icons/fa";
import MatchingNotification from "../notifications/MatchingNotification";
import "../../assets/styles/NotificationDropdown.css";
import { markAsRead } from "../../services/notificationService";

const NotificationDropdown = ({
  isLoggedIn,
  notifications,
  setNotifications,
  unreadCount,
  setUnreadCount,
}) => {
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const notificationRef = useRef(null);
  const notificationToggleRef = useRef(null);
  const navigate = useNavigate();

  // Đóng dropdown thông báo khi click bên ngoài
  useEffect(() => {
    if (!isNotificationOpen) return;
    function handleClickOutside(event) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target) &&
        notificationToggleRef.current &&
        !notificationToggleRef.current.contains(event.target)
      ) {
        setIsNotificationOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isNotificationOpen]);

  const toggleNotification = () => {
    console.log("Toggle notification dropdown");
    setIsNotificationOpen(!isNotificationOpen);
  };

  const handleViewMore = () => {
    console.log("Xem thêm thông báo");
  };

  // Đánh dấu thông báo đã đọc khi click và xử lý redirect
  const handleNotificationClick = (notificationId) => {
    if (!notificationId) return;
    markAsRead(notificationId);
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n))
    );
    setUnreadCount((prev) => (prev > 0 ? prev - 1 : 0));

    const notification = notifications.find((n) => n.id === notificationId);
    if (notification?.redirectTo) {
      navigate(notification.redirectTo);
    }
  };

    return (
    <div className="dropdown">
      <button
        className="dropdown-toggle notification-toggle"
        onClick={toggleNotification}
        aria-haspopup="true"
        aria-expanded={isNotificationOpen}
        ref={notificationToggleRef}>
        <FaBell className="icon" />
        {unreadCount > 0 && (
          <span className="notification-badge">{unreadCount}</span>
        )}
      </button>
      <div
        className={`notification-dropdown ${isNotificationOpen ? "show" : ""}`}
        ref={notificationRef}>
        <div className="notification-header">
          <h3>Notifications</h3>
        </div>
        <div className="notification-content">
          {notifications
            .sort((a, b) => new Date(b.time) - new Date(a.time))
            .slice(0, 5)
            .map((notification) => (
              <div
                key={notification.id || notification.type + notification.time}
                onClick={() =>
                  !notification.is_read &&
                  handleNotificationClick(notification.id)
                }
                style={{
                  cursor: notification.is_read ? "default" : "pointer",
                }}>
                <MatchingNotification notification={notification} />
              </div>
            ))}
          {notifications.length === 0 && (
            <div className="no-notifications">No notifications available</div>
          )}
        </div>
        <div className="view-more-container">
          <button onClick={handleViewMore} className="view-more-btn">
            View More
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationDropdown;
