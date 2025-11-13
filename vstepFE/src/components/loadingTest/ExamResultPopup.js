// src/components/exam/ExamResultPopup.js
import Swal from "sweetalert2";

export const showExamResult = async (response, navigate) => {
  const passed = response.avg_score >= 5;
  if (passed) {
    localStorage.setItem("hasCompletedExam", "true");
  }

  const result = await Swal.fire({
    title: passed ? "🎉 Congratulations!" : "📊 Examination Result",
    html: `
      <p><strong>Average Score:</strong> ${response.avg_score} / 10</p>
      <p><strong>Current Level:</strong> ${response.new_level}</p>
      ${
        passed
          ? "<p>You’ve unlocked your publishing rights and can proceed.</p>"
          : "<p>You need more practice before accessing profile features.</p>"
      }
    `,
    icon: passed ? "success" : "info",
    showCancelButton: true,
    confirmButtonText: passed ? "Publish Now" : "Practice",
    cancelButtonText: passed ? "Keep Practicing" : "View Profile",
    confirmButtonColor: "#4F46E5",
    cancelButtonColor: "#6B7280",
    customClass: {
      popup: "swal2-popup",
      confirmButton: "swal2-confirm button-animated",
      cancelButton: "swal2-cancel button-animated",
    },
  });

  if (result.isConfirmed) {
    navigate(passed ? "/checkbox-component" : "/practice");
  } else {
    navigate(passed ? "/practice" : "/profile");
  }
};
