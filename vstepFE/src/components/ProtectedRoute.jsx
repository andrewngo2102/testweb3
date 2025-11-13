// src/components/ProtectedRoute.jsx
import Swal from "sweetalert2";

const ProtectedRoute = ({ children }) => {
  const hasCompletedExam = localStorage.getItem("hasCompletedExam") === "true";

  if (!hasCompletedExam) {
    Swal.fire({
      icon: "warning",
      title: "Access Restricted",
      text: "You must complete a test before accessing this page.",
      confirmButtonText: "Go to Test",
      confirmButtonColor: "#3085d6",
    }).then(() => {
      window.location.href = "/exam";
    });

    return null;
  }

  return children;
};

export default ProtectedRoute;
