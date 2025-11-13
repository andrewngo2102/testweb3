/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";

const ResetCountdown = () => {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const nextMonday = new Date();
      // Tính ngày thứ Hai tiếp theo
      nextMonday.setDate(now.getDate() + ((1 + 7 - now.getDay()) % 7 || 7));
      nextMonday.setHours(2, 0, 0, 0); // Đặt giờ reset là 2:00 AM

      // Nếu hôm nay là thứ Hai và đã qua 2:00 AM, nhảy sang tuần sau
      if (now.getDay() === 1 && now.getHours() >= 2) {
        nextMonday.setDate(nextMonday.getDate() + 7);
      }

      const diff = nextMonday - now;
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      setTimeLeft(
        `${
          days > 0 ? days + " ngày " : ""
        }${hours} giờ ${minutes} phút ${seconds} giây`
      );
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, []);

  return;
  // <p>Reset bảng xếp hạng tiếp theo trong: {timeLeft}</p>;
};

export default ResetCountdown;
