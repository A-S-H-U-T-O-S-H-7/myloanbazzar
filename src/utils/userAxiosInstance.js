import axios from "axios";
import { TokenManager } from "@/utils/tokenManager";

// Customer (website) API client.
//
// The backend sends the customer tokens as HttpOnly cookies (access_token + refresh_token)
// on /user/login/verify and rotates them on /user/refresh. Like the CRM client
// (src/utils/axiosInstance.js), the browser calls the API directly with credentials;
// cross-site, this needs the backend's cookies to be SameSite=None and this origin in its
// CORS list.
const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://live.myloanbazar.in/api/";

const userApi = axios.create({
    baseURL: API_URL,
    timeout: 60000,
    withCredentials: true,
    headers: { Accept: "application/json" },
});

// Login, refresh and logout are never retried with a refresh.
const isAuthRequest = (url = "") =>
    ["/user/login/", "/user/refresh", "/user/logout"].some((path) => url.includes(path));

// One refresh at a time: requests that fail together wait for the same refresh.
let refreshPromise = null;

const refreshSession = () => {
    if (!refreshPromise) {
        refreshPromise = userApi.post("/user/refresh").finally(() => {
            refreshPromise = null;
        });
    }
    return refreshPromise;
};

userApi.interceptors.request.use((config) => {
    // CRM staff viewing a customer's profile use a Bearer token kept in sessionStorage.
    // Customers themselves are authenticated by the HttpOnly cookie, never by a header.
    const { token, type } = TokenManager.getToken();
    if (type === "admin_view" && token) {
        config.headers.Authorization = `Bearer ${token}`;
        config._adminView = true;
    }
    return config;
});

userApi.interceptors.response.use(
    // Body only, unless the caller asked for the whole response (see userRequest).
    (response) => (response.config?._fullResponse ? response : response.data),
    async (error) => {
        const original = error.config;

        // Access token expired: refresh once with the refresh-token cookie, then retry.
        if (
            error.response?.status === 401 &&
            original &&
            !original._retry &&
            !original._adminView &&
            !isAuthRequest(original.url)
        ) {
            original._retry = true;
            try {
                await refreshSession();
                return userApi(original);
            } catch (refreshError) {
                // 409: another tab refreshed at the same moment and already set new cookies.
                if (refreshError.response?.status === 409) {
                    return userApi(original);
                }
            }
        }

        return Promise.reject(error);
    }
);

/**
 * Request with the cookie session that, like fetch, resolves for any server answer:
 * { ok, status, statusText, data }. Rejects only when no answer arrived (network error,
 * timeout, cancel). A 401 is still refreshed and retried once by the interceptor above.
 */
export const userRequest = async (config) => {
    try {
        const response = await userApi.request({ ...config, _fullResponse: true });
        return { ok: true, status: response.status, statusText: response.statusText, data: response.data };
    } catch (error) {
        if (error.response) {
            return {
                ok: false,
                status: error.response.status,
                statusText: error.response.statusText,
                data: error.response.data,
            };
        }
        throw error;
    }
};

export default userApi;
