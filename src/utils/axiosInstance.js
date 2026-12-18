import axios from "axios";
import { useAdminAuthStore } from "@/lib/store/authAdminStore";

// Backend API, called directly by the browser.
const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://live.myloanbazar.in/api/";

const api = axios.create({
    baseURL: API_URL,
    timeout: 1000000,
    // Send and accept the HttpOnly auth cookies (admin access + refresh token). Cross-site,
    // this needs the backend's cookies to be SameSite=None and this origin in its CORS list.
    withCredentials: true,
});

// Helper to check if the request is authentication-related
const isAuthRequest = (url = "") => {
    const authEndpoints = ['/crm/login', '/crm/refresh', '/crm/logout', '/login', '/auth', '/signin'];
    return authEndpoints.some(endpoint => url.includes(endpoint));
};

// One refresh at a time: requests that fail together wait for the same refresh.
let refreshPromise = null;

const refreshSession = () => {
    if (!refreshPromise) {
        // The refresh token is the HttpOnly cookie; the backend rotates both cookies.
        refreshPromise = api.post("/crm/refresh").finally(() => {
            refreshPromise = null;
        });
    }
    return refreshPromise;
};

const endSession = () => {
    useAdminAuthStore.getState().clearSession();

    if (typeof window !== "undefined") {
        window.location.href = "/crm";
    }
};

api.interceptors.request.use(
    (config) => {
        // No Authorization header: the access token travels as an HttpOnly cookie.
        config.headers["X-App-Version"] = "1.0.0";

        // Store original URL for response interceptor
        config._isAuthRequest = isAuthRequest(config.url);

        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response.data,
    async (error) => {
        // Aborted requests (for example, when a modal closes) are expected.
        if (axios.isCancel(error)) {
            return Promise.reject(error);
        }

        const original = error.config;
        const status = error.response?.status;

        // Access token expired: refresh once with the refresh-token cookie, then retry.
        if (
            status === 401 &&
            original &&
            !original._isAuthRequest &&
            !original._retry &&
            !original._skipAuthRedirect &&
            useAdminAuthStore.getState().isAuthenticated
        ) {
            original._retry = true;
            try {
                await refreshSession();
                return api(original);
            } catch (refreshError) {
                // 409: another tab refreshed at the same moment and already set new cookies.
                if (refreshError.response?.status === 409) {
                    return api(original);
                }
                endSession();
                return Promise.reject(error);
            }
        }

        if (error.response) {
            // Only logout/redirect for 401 if NOT an auth request (or the caller handles it:
            // _skipAuthRedirect, used by login to check the session cookie).
            if (status === 401 && !original?._isAuthRequest && !original?._skipAuthRedirect) {
                endSession();
            } else if (status === 500) {
                console.error("Server error:", error.response.data?.message);
            }
        } else {
            console.error("Network error:", error.message);
        }
        return Promise.reject(error);
    }
);

export default api;
