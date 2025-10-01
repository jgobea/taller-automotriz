import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { saveToken, clearToken, getUserFromToken, getToken } from "../utils/authStorage";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => getToken() || null);
  const [user, setUser] = useState(() => getUserFromToken());

  useEffect(() => {
    if (token) {
      setUser(getUserFromToken());
    } else {
      setUser(null);
    }
  }, [token]);

  const login = useCallback((newToken) => {
    saveToken(newToken);
    setToken(newToken);
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setToken(null);
  }, []);

  const value = useMemo(() => ({ token, user, isAuthenticated: !!token, login, logout }), [token, user, login, logout]);
  
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
