// src/services/notificationService.js
import authService from "./authService";

// Get user from storage
export const getUserFromStorage = authService.getUserFromStorage;

// Lấy danh sách tất cả thông báo từ localStorage
export const getAllNotifications = () => {
  try {
    return JSON.parse(localStorage.getItem("notifications") || "[]");
  } catch (error) {
    console.error("Lỗi khi lấy thông báo:", error);
    return [];
  }
};

// Tạo thông báo matching mới
export const createMatchingNotification = (eliteId, learnerId, eliteRank, learnerRank) => {
  const notifications = getAllNotifications();
  const isElite = localStorage.getItem("is_elite_partner") === "true";

  // Tạo thông báo cho Elite
  const eliteMessage = `Người dùng đã được kết nối với ${learnerId} có rank ${learnerRank}.${
    !isElite ? " Hãy bắt đầu làm đề để thăng hạng!" : ""
  }`;
  notifications.unshift({
    id: Date.now().toString(),
    type: "matching",
    elite_id: eliteId,
    learner_id: learnerId,
    title: "Thông báo matching",
    message: eliteMessage,
    is_read: false,
    time: new Date().toLocaleString(),
    redirectTo: !isElite ? "/practice" : null, // Nếu không phải Elite, thêm link redirect
  });

  localStorage.setItem("notifications", JSON.stringify(notifications));
};

// Tạo thông báo Elite hoặc Elite bị thu hồi
export const createEliteStatusNotification = (user, eliteInfo) => {
  if (!user || !eliteInfo) return;

  const notifications = getAllNotifications();

  // Kiểm tra trạng thái Elite hiện tại
  const isElite = eliteInfo.is_elite_partner;
  const latestEliteNotification = notifications
    .filter((n) => n.user_id === user.user_id && (n.type === "elite" || n.type === "elite_revoked"))
    .sort((a, b) => new Date(b.time) - new Date(a.time))[0];

  // Nếu trạng thái không thay đổi, không tạo thông báo mới
  if (
    latestEliteNotification &&
    ((latestEliteNotification.type === "elite" && isElite) ||
     (latestEliteNotification.type === "elite_revoked" && !isElite))
  ) {
    return;
  }

  // Tạo thông báo mới nếu trạng thái thay đổi
  if (isElite) {
    console.log("Tạo thông báo Elite cho user:", user.user_id);
    notifications.unshift({
      id: Date.now().toString(),
      type: "elite",
      user_id: user.user_id,
      title: "🎉 Chúc mừng!",
      message: "Bạn đã trở thành Elite Partner!",
      is_read: false,
      time: new Date().toLocaleString(),
    });
  } else {
    console.log("Tạo thông báo Elite bị thu hồi cho user:", user.user_id);
    notifications.unshift({
      id: Date.now().toString(),
      type: "elite_revoked",
      user_id: user.user_id,
      title: "Thông báo quan trọng!",
      message: "Trạng thái Elite Partner của bạn đã bị thu hồi.",
      is_read: false,
      time: new Date().toLocaleString(),
    });
  }

  localStorage.setItem("notifications", JSON.stringify(notifications));
  console.log("Danh sách thông báo sau khi thêm:", notifications);
};

// Tạo thông báo kết quả bài tập
export const createPracticeResultNotification = (materialId, userId, data) => {
  const notifications = getAllNotifications();

  notifications.unshift({
    id: Date.now().toString(),
    type: "practice_result",
    material_id: materialId,
    user_id: userId,
    title: "Kết quả bài tập",
    message: `Bạn đã hoàn thành bài tập ${data.material_name}. Điểm: ${data.score}%, Đúng: ${data.correct_answers}/${data.total_questions}`,
    is_read: false,
    time: new Date().toLocaleString(),
  });

  localStorage.setItem("notifications", JSON.stringify(notifications));
};

// Cập nhật thông báo kết quả bài tập
export const updatePracticeResult = (materialId, userId, data) => {
  const notifications = getAllNotifications();
  const updatedNotifications = notifications.map((notification) =>
    notification.type === "practice_result" &&
    notification.material_id === materialId &&
    notification.user_id === userId
      ? {
          ...notification,
          message: `Bạn đã hoàn thành bài tập ${data.material_name}. Điểm: ${data.score}%, Đúng: ${data.correct_answers}/${data.total_questions}`,
        }
      : notification
  );

  localStorage.setItem("notifications", JSON.stringify(updatedNotifications));
};

// Đánh dấu thông báo đã đọc
export const markAsRead = (notificationId) => {
  const notifications = getAllNotifications();
  const updatedNotifications = notifications.map((notification) =>
    notification.id === notificationId
      ? { ...notification, is_read: true }
      : notification
  );

  localStorage.setItem("notifications", JSON.stringify(updatedNotifications));
  return true;
};