import { useAdminAuthStore } from "@/lib/store/authAdminStore";

const TOKEN_KEYS = {
  USER: 'user_auth_token',
  ADMIN_VIEW: 'admin_view_token',
  USER_DATA: 'user_data',
  ADMIN_VIEW_DATA: 'admin_view_data' 
};

export const TokenManager = {
  // Kept for existing callers. The customer token is an HttpOnly cookie and is never
  // stored here: only the profile data is kept (same as setUserSession).
  setUserToken: (token, userData) => {
    TokenManager.setUserSession(userData);
  },

  // Removes customer tokens saved in localStorage by the old (pre-cookie) login.
  purgeLegacyTokens: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(TOKEN_KEYS.USER);
      localStorage.removeItem('access_token');
    }
  },
  
  // Customer logged in with HttpOnly cookies: the tokens stay in the cookies, only the
  // profile data is kept here (it also marks that a session may exist).
  setUserSession: (userData) => {
    if (typeof window !== 'undefined') {
      sessionStorage.clear();

      localStorage.removeItem(TOKEN_KEYS.ADMIN_VIEW);
      localStorage.removeItem(TOKEN_KEYS.ADMIN_VIEW_DATA);
      // Tokens saved by the old login, before cookies.
      localStorage.removeItem(TOKEN_KEYS.USER);
      localStorage.removeItem('access_token');

      localStorage.setItem(TOKEN_KEYS.USER_DATA, JSON.stringify(userData || {}));
    }
  },

  // True when a customer session may exist (cookie login, or CRM staff viewing a profile).
  hasUserSession: () => {
    if (typeof window === 'undefined') return false;
    return !!(
      sessionStorage.getItem(TOKEN_KEYS.ADMIN_VIEW) ||
      localStorage.getItem(TOKEN_KEYS.USER_DATA)
    );
  },

  // Admin viewing user profile
  setAdminViewToken: (token, userData) => {
    if (typeof window !== 'undefined') {
      // Clear only user tokens, NOT all localStorage
      localStorage.removeItem(TOKEN_KEYS.USER);
      localStorage.removeItem(TOKEN_KEYS.USER_DATA);
      
      sessionStorage.setItem(TOKEN_KEYS.ADMIN_VIEW, token);
      sessionStorage.setItem(TOKEN_KEYS.ADMIN_VIEW_DATA, JSON.stringify(userData));
    }
  },
  
  getToken: () => {
    if (typeof window === 'undefined') {
      return { token: null, type: 'none', data: {} };
    }
    
    const adminViewToken = sessionStorage.getItem(TOKEN_KEYS.ADMIN_VIEW);
    if (adminViewToken) {
      return {
        token: adminViewToken,
        type: 'admin_view',
        data: JSON.parse(sessionStorage.getItem(TOKEN_KEYS.ADMIN_VIEW_DATA) || '{}')
      };
    }
    
    // Customers and CRM admins are authenticated by HttpOnly cookies: no token to return.

    const adminAuthToken = useAdminAuthStore.getState().getToken();
    if (adminAuthToken) {
      return {
        token: adminAuthToken,
        type: 'admin',
        data: useAdminAuthStore.getState().user || {}
      };
    }

    return { token: null, type: 'none', data: {} };
  },
  
  // Clear all tokens
  clearAllTokens: () => {
    if (typeof window !== 'undefined') {
      Object.values(TOKEN_KEYS).forEach(key => {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      });
      localStorage.removeItem('access_token');
    }
  },
  
  isAdminView: () => {
    if (typeof window === 'undefined') return false;
    return !!sessionStorage.getItem(TOKEN_KEYS.ADMIN_VIEW);
  } 
};