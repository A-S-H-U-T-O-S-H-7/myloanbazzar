"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { TokenManager } from '@/utils/tokenManager';
import userApi from '@/utils/userAxiosInstance';

const getUserFromResponse = (result) => result?.user || result?.data || result;

const AuthContext = createContext({
  user: null,
  loading: true,
  fetchUserData: () => {},
  login: () => {},
  logout: () => {},
  completeRegistration: () => {},
  isAuthenticated: () => false
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // The session is the HttpOnly cookie: /user/me tells whether it is valid.
  const fetchUserData = async () => {
    setLoading(true);

    if (!TokenManager.hasUserSession()) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const result = await userApi.get("/user/me");
      setUser(getUserFromResponse(result));
    } catch (error) {
      console.warn("/me API failed, clearing session", error);
      TokenManager.clearAllTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // Called after /user/login/verify succeeded; the backend has set the HttpOnly cookies.
  // `token` is no longer used (browsers never receive it) and is kept for existing callers.
  const login = async (userData, token) => {
    try {
      TokenManager.setUserSession(userData);

      // Confirms the cookie session works and loads fresh profile data.
      const result = await userApi.get("/user/me");
      setUser(getUserFromResponse(result));
      setLoading(false);
      return true;
    } catch (error) {
      console.error("Login error:", error);
      TokenManager.clearAllTokens();
      setUser(null);
      setLoading(false);
      return false;
    }
  };

  // `token` is no longer used: the session is the HttpOnly cookie set by the backend.
  const completeRegistration = async (token, userData) => {
    try {
      TokenManager.setUserSession(userData);
      setUser(userData);
      setLoading(false);
      console.log("Registration completed:", userData);
      return true;
    } catch (error) {
      console.error("Registration completion error:", error);
      return false;
    }
  };

  const logout = async () => {
    try {
      // Ends the session on the server and clears the HttpOnly cookies.
      try {
        await userApi.post("/user/logout");
      } catch (apiError) {
        console.warn("Logout API call failed:", apiError);
      }

      TokenManager.clearAllTokens();
    } catch (error) {
      console.warn("Error clearing tokens:", error);
    }

    setUser(null);
    setLoading(false);
  };

  const isAuthenticated = () => {
    return !!user;
  };

  useEffect(() => {
    // Tokens from the old login must not stay in localStorage.
    TokenManager.purgeLegacyTokens();

    if (TokenManager.hasUserSession() && !user) {
      fetchUserData();
    } else {
      setLoading(false);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        fetchUserData,
        login,
        logout,
        completeRegistration,
        isAuthenticated
      }}
    >
      {children} 
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};