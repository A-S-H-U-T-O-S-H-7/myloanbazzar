"use client";
import api from "@/utils/axiosInstance";
import { create } from "zustand";
import { persist } from "zustand/middleware";

// The access and refresh tokens are HttpOnly cookies set by the backend (/crm/login,
// /crm/refresh). JavaScript never sees or stores them; the browser sends them itself.
const signedOutState = {
  user: null,
  permissions: null,
  isAuthenticated: false,
  loading: false,
  initializing: false,
  error: null,
};

export const useAdminAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      permissions: null,
      isAuthenticated: false,
      loading: false,
      initializing: true,
      error: null,

      login: async (credentials) => {
        try {
          // Reset states before login attempt
          set({ loading: true, error: null });
          
          const res = await api.post("/crm/login", credentials);
          
          // Log response structure for debugging
          console.log("Login response:", res);
          
          // Validate response structure
          if (!res) {
            throw new Error("Invalid response structure");
          }
          
          const adminData = res.admin || res.data?.admin;
          
          if (!adminData) {
            throw new Error("No admin data received");
          }
          
          const { permissions, ...userWithoutPermissions } = adminData;

          // No permissions row for this admin: every CRM page would be refused, so say so
          // instead of staying on the login page, and end the session just created.
          if (!permissions) {
            api.post("/crm/logout").catch(() => {});
            set({
              ...signedOutState,
              error: "Your account has no CRM permissions assigned. Please ask an administrator to set your permissions in Manage Admin.",
            });
            return false;
          }

          // No token in the body: the backend has set the HttpOnly auth cookies. Check the
          // browser kept them before opening the CRM, else every page would bounce to login.
          try {
            await api.get("/crm/me", { _skipAuthRedirect: true });
          } catch (meError) {
            if (meError.response?.status === 401) {
              console.error(
                "Login succeeded but the session cookie was not stored. The API sends its auth " +
                "cookies with SameSite=Strict, which a browser drops when this page is on a " +
                "different site. Set AUTH_COOKIE_SAMESITE=none on the API server."
              );
              set({
                ...signedOutState,
                error: "Login succeeded, but your browser did not keep the login cookie, so the dashboard cannot open. Please contact support.",
              });
              return false;
            }
            throw meError;
          }

          // Session cookie works.
          set({
            user: userWithoutPermissions,
            permissions: permissions,
            isAuthenticated: true,
            loading: false,
            initializing: false,
            error: null, // Clear any previous errors
          });
          
          return true; // Return success indicator
          
        } catch (err) {
          console.error("Login error:", err);
          
          // Show the server's own message when it sent one; generic texts only as fallback.
          const serverMessage = err.response?.data?.message || err.response?.data?.error;
          let errorMessage = "Login failed. Please try again.";

          if (serverMessage) {
            errorMessage = serverMessage;
          } else if (err.code === 'ECONNABORTED') {
            errorMessage = "Request timeout. Please check your connection.";
          } else if (err.message?.includes('Network Error')) {
            errorMessage = "Network error. Please check your internet connection.";
          } else if (err.response?.status === 401) {
            errorMessage = "Invalid username or password.";
          } else if (err.response?.status === 403) {
            errorMessage = "Access denied. Please contact administrator.";
          } else if (err.message) {
            errorMessage = err.message;
          }
          
          set({ ...signedOutState, error: errorMessage });

          return false;
        }
      },

      // Ends the session on the server (revokes the refresh token, clears the cookies)
      // and signs out locally right away.
      logout: () => {
        const request = api.post("/crm/logout").catch((err) => {
          console.error("Logout request failed:", err);
        });
        get().clearSession();
        return request;
      },

      // Local sign-out only (used when the server has already ended the session).
      clearSession: () => {
        set({ ...signedOutState });
      },
      
      setUser: (user) => set({ user }),
      
      setPermissions: (permissions) => set({ permissions }),
      
      hasPermission: (permissionKey) => {
        const { permissions } = get();
        if (!permissions) return false;
        
        const permissionValue = permissions[permissionKey];
        
        return permissionValue === true || 
               permissionValue === 1 || 
               permissionValue === '1' || 
               permissionValue === 'true';
      },
      
      resetError: () => set({ error: null }),
      
      // Kept for existing callers: the token is an HttpOnly cookie and cannot be read here.
      getToken: () => null,

      refreshUser: async () => {
        try {
          if (!get().isAuthenticated) {
            set({ initializing: false, loading: false });
            return;
          }
          
          set({ initializing: true, error: null });
          const res = await api.get("/crm/me");
          
          // Validate response structure
          const adminData = res.admin || res.data?.admin;
          
          if (!adminData) {
            throw new Error("No admin data received");
          }
          
          const { permissions, ...userWithoutPermissions } = adminData;
          
          set({
            user: userWithoutPermissions,
            permissions: permissions,
            isAuthenticated: true,
            initializing: false,
            error: null,
          });
        } catch (err) {
          console.error("Refresh user error:", err);
          set({
            error: err.response?.data?.message || "Failed to refresh user data",
            loading: false,
            initializing: false,
            isAuthenticated: false,
          });
        }
      },
      
      // Add a helper to check if loading is stuck (optional timeout)
      clearStuckLoading: () => {
        const state = get();
        if (state.loading === true) {
          console.warn("Loading state stuck, resetting...");
          set({ loading: false, error: "Request timed out. Please try again." });
        }
      },
    }),
    {
      name: "admin-auth",
      // Only profile data is kept in localStorage, never a token.
      partialize: (state) => ({
        user: state.user,
        permissions: state.permissions,
        isAuthenticated: state.isAuthenticated,
      }),

      // v0 stored the token in localStorage. Those sessions have no auth cookies, so drop the
      // stored token and ask for a fresh login.
      version: 1,
      migrate: (persistedState, version) => {
        if (version < 1) {
          return { ...signedOutState };
        }
        return persistedState;
      },

      onRehydrateStorage: () => (state) => {
        if (state) {
          state.loading = false;
          state.initializing = false;
        }
      },
    }
  )
);
