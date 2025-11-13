import { createContext, useState, useEffect } from "react";
import authService from "../services/authService";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = authService.getUserFromStorage();
    if (userData) setUser(userData);
  }, []);

  const login = (userData) => {
    setUser(userData);
    authService.saveUserDataToLocalStorage(userData, userData.token);
  };

  const logout = () => {
    setUser(null);
    authService.logout();
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};