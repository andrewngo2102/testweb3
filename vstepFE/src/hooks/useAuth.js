import { useState, useEffect } from "react";
import authService from "../services/authService";

const useAuth = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Check login status
  useEffect(() => {
    const checkLoginStatus = () => {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("user_id");
      setIsLoggedIn(!!(token && userId));
    };

    checkLoginStatus();
    window.addEventListener("storage", checkLoginStatus);
    window.addEventListener("focus", checkLoginStatus);

    return () => {
      window.removeEventListener("storage", checkLoginStatus);
      window.removeEventListener("focus", checkLoginStatus);
    };
  }, []);

  // Handle logout on browser close
  useEffect(() => {
    let isRefreshing = false;

    const handleBeforeUnload = (event) => {
      if (
        event.persisted ||
        (window.performance && performance.navigation.type === 1)
      ) {
        isRefreshing = true;
        return;
      }
      if (!isRefreshing && isLoggedIn) {
        authService.logout();
      }
    };

    const handlePageShow = (event) => {
      if (event.persisted) {
        isRefreshing = false;
      }
    };

    const handleUnload = () => {
      if (!isRefreshing && isLoggedIn) {
        authService.logout();
      }
    };

    if (isLoggedIn) {
      window.addEventListener("beforeunload", handleBeforeUnload);
      window.addEventListener("pageshow", handlePageShow);
      window.addEventListener("unload", handleUnload);
    }

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("pageshow", handlePageShow);
      window.removeEventListener("unload", handleUnload);
    };
  }, [isLoggedIn]);

  return { isLoggedIn, setIsLoggedIn };
};

export default useAuth;