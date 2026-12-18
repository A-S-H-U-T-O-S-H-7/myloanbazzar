"use client";
import api from "@/utils/axiosInstance";
import { create } from "zustand";
import { persist } from "zustand/middleware";

const encodeToken = (token) => (token ? btoa(token) : null);
const decodeToken = (encoded) => (encoded ? atob(encoded) : null);

export const useAdminAuthStore = create(
  persist(
    (set, get) => ({
      token: null,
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
          
          // Ensure token exists
          if (!res.token && !res.data?.token) {
            throw new Error("No token received");
          }
          
          const token = res.token || res.data?.token;
          
          set({
            token: encodeToken(token),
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
          
          // Extract meaningful error message
          let errorMessage = "Login failed. Please try again.";
          
          if (err.response?.data?.message) {
            errorMessage = err.response.data.message;
          } else if (err.response?.data?.error) {
            errorMessage = err.response.data.error;
          } else if (err.message) {
            errorMessage = err.message;
          }
          
          // Check for specific error types
          if (err.code === 'ECONNABORTED') {
            errorMessage = "Request timeout. Please check your connection.";
          } else if (err.message?.includes('Network Error')) {
            errorMessage = "Network error. Please check your internet connection.";
          } else if (err.response?.status === 401) {
            errorMessage = "Invalid username or password.";
          } else if (err.response?.status === 403) {
            errorMessage = "Access denied. Please contact administrator.";
          }
          
          set({
            token: null,
            user: null,
            permissions: null,
            isAuthenticated: false,
            error: errorMessage,
            loading: false, 
            initializing: false,
          });
          
          return false; 
        }
      },
      
      logout: () => {
        set({
          token: null,
          user: null,
          permissions: null,
          isAuthenticated: false,
          loading: false,
          initializing: false,
          error: null,
        });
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
      
      getToken: () => {
        const encoded = get().token;
        return decodeToken(encoded);
      },

      refreshUser: async () => {
        try {
          const token = get().getToken();
          if (!token) {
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
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        permissions: state.permissions,
        isAuthenticated: state.isAuthenticated,
      }),
      
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.loading = false;
          state.initializing = false;
        }
      },
    }
  )
);
