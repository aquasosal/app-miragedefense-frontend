// Authentication utilities for MirageDefense

import { AUTH_CONFIG, apiClient } from '../config/api';

// Check if running in development mode
const isDev = import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEBUG_LOGS === 'true';

// Logger that only logs in development
const devLog = {
  log: (...args: unknown[]) => isDev && console.log(...args),
  error: (...args: unknown[]) => isDev && console.error(...args),
  warn: (...args: unknown[]) => isDev && console.warn(...args),
};

// Types
export interface AuthToken {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

export interface UserInfo {
  id: string;
  email: string;
  name: string;
  company_id: string;
  company_name: string;
  role: 'admin' | 'user' | 'viewer';
  permissions: string[];
  subscription_type?: 'vip' | 'standard';
  subscription_tier?: 'free' | 'basic' | 'professional' | 'enterprise';
  subscription_expires_at?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: UserInfo | null;
  token: string | null;
  expiresAt: number | null;
}

// Local Storage Keys
const STORAGE_KEYS = {
  TOKEN: AUTH_CONFIG.TOKEN_KEY,
  REFRESH_TOKEN: AUTH_CONFIG.REFRESH_TOKEN_KEY,
  TOKEN_EXPIRY: AUTH_CONFIG.TOKEN_EXPIRY_KEY,
  USER_INFO: 'miragedefense_user_info',
} as const;

// JWT Token Management
export const tokenManager = {
  /**
   * Store authentication token and related data
   */
  setToken: (authData: AuthToken, userInfo?: UserInfo): void => {
    try {
      const expiresAt = Date.now() + (authData.expires_in * 1000);

      localStorage.setItem(STORAGE_KEYS.TOKEN, authData.access_token);
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, authData.refresh_token);
      localStorage.setItem(STORAGE_KEYS.TOKEN_EXPIRY, expiresAt.toString());

      if (userInfo) {
        localStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(userInfo));
      }

      devLog.log('Auth token stored successfully');
    } catch (error) {
      devLog.error('Failed to store auth token:', error);
    }
  },

  /**
   * Retrieve stored authentication token
   */
  getToken: (): string | null => {
    try {
      return localStorage.getItem(STORAGE_KEYS.TOKEN);
    } catch (error) {
      devLog.error('Failed to retrieve auth token:', error);
      return null;
    }
  },

  /**
   * Retrieve stored refresh token
   */
  getRefreshToken: (): string | null => {
    try {
      return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    } catch (error) {
      devLog.error('Failed to retrieve refresh token:', error);
      return null;
    }
  },

  /**
   * Get token expiry timestamp
   */
  getTokenExpiry: (): number | null => {
    try {
      const expiry = localStorage.getItem(STORAGE_KEYS.TOKEN_EXPIRY);
      return expiry ? parseInt(expiry, 10) : null;
    } catch (error) {
      devLog.error('Failed to retrieve token expiry:', error);
      return null;
    }
  },

  /**
   * Check if current token is valid and not expired
   */
  isTokenValid: (): boolean => {
    const token = tokenManager.getToken();
    const expiry = tokenManager.getTokenExpiry();

    if (!token || !expiry) {
      return false;
    }

    // Check if token is expired (with 5 minute buffer)
    const bufferTime = 5 * 60 * 1000; // 5 minutes
    return Date.now() < (expiry - bufferTime);
  },

  /**
   * Check if token is expired but refresh token might be valid
   */
  canRefreshToken: (): boolean => {
    const refreshToken = tokenManager.getRefreshToken();
    return !!refreshToken;
  },

  /**
   * Clear all stored authentication data
   */
  clearToken: (): void => {
    try {
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.TOKEN_EXPIRY);
      localStorage.removeItem(STORAGE_KEYS.USER_INFO);

      devLog.log('Auth data cleared successfully');
    } catch (error) {
      devLog.error('Failed to clear auth data:', error);
    }
  },
};

// User Information Management
export const userManager = {
  /**
   * Store user information
   */
  setUserInfo: (userInfo: UserInfo): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(userInfo));
    } catch (error) {
      devLog.error('Failed to store user info:', error);
    }
  },

  /**
   * Retrieve stored user information
   */
  getUserInfo: (): UserInfo | null => {
    try {
      const userInfo = localStorage.getItem(STORAGE_KEYS.USER_INFO);
      return userInfo ? JSON.parse(userInfo) : null;
    } catch (error) {
      devLog.error('Failed to retrieve user info:', error);
      return null;
    }
  },

  /**
   * Clear user information
   */
  clearUserInfo: (): void => {
    try {
      localStorage.removeItem(STORAGE_KEYS.USER_INFO);
    } catch (error) {
      devLog.error('Failed to clear user info:', error);
    }
  },
};

// Authentication State Management
export const authState = {
  /**
   * Get current authentication state
   */
  getAuthState: (): AuthState => {
    const isAuthenticated = tokenManager.isTokenValid();
    const user = userManager.getUserInfo();
    const token = tokenManager.getToken();
    const expiresAt = tokenManager.getTokenExpiry();

    return {
      isAuthenticated,
      user,
      token,
      expiresAt,
    };
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated: (): boolean => {
    return tokenManager.isTokenValid();
  },

  /**
   * Check if user has specific permission
   */
        hasPermission: (user: UserInfo | null, permission: string): boolean => {
          if (!user) {
            return false;
          }
          return user.permissions.includes(permission) || user.role === 'admin';
        },
  
        /**
         * Check if user has specific role
         */
        hasRole: (user: UserInfo | null, role: UserInfo['role']): boolean => {
          if (!user) {
            return false;
          }
          return user.role === role || user.role === 'admin';
        },
  
        /**
         * Get current user
         */
        getCurrentUser: (): UserInfo | null => {
          if (!tokenManager.isTokenValid()) {
            return null;
          }
          return userManager.getUserInfo();
        },
  /**
   * Get current company ID
   */
  getCompanyId: (): string | null => {
    const user = authState.getCurrentUser();
    return user?.company_id || import.meta.env.VITE_COMPANY_ID || null;
  },

  /**
   * Check if user has VIP subscription
   */
  isVipUser: (): boolean => {
    const user = authState.getCurrentUser();
    if (!user || !authState.isAuthenticated()) {
      return false;
    }

    return user.subscription_type === 'vip';
  },

  /**
   * Check if user subscription is active
   */
  isSubscriptionActive: (): boolean => {
    const user = authState.getCurrentUser();
    if (!user || !authState.isAuthenticated()) {
      return false;
    }

    if (!user.subscription_expires_at) {
      return true; // Assume active if no expiry date
    }

    const expiryDate = new Date(user.subscription_expires_at);
    return expiryDate > new Date();
  },

  /**
   * Get subscription status info
   */
  getSubscriptionInfo: (): {
    type: 'vip' | 'standard' | null;
    isActive: boolean;
    expiresAt: Date | null;
    daysRemaining: number | null;
  } => {
    const user = authState.getCurrentUser();

    if (!user || !authState.isAuthenticated()) {
      return {
        type: null,
        isActive: false,
        expiresAt: null,
        daysRemaining: null,
      };
    }

    const expiresAt = user.subscription_expires_at ? new Date(user.subscription_expires_at) : null;
    const isActive = authState.isSubscriptionActive();
    const daysRemaining = expiresAt ? Math.ceil((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null;

    return {
      type: user.subscription_type || 'standard',
      isActive,
      expiresAt,
      daysRemaining,
    };
  },

  /**
   * Check if user can access VIP features
   */
  canAccessVipFeatures: (): boolean => {
    return authState.isVipUser() && authState.isSubscriptionActive();
  },
};

// Authentication Actions
export const authActions = {
  /**
   * Login with credentials
   */
  login: async (email: string, password: string): Promise<{
    success: boolean;
    error?: string;
  }> => {
    try {
      devLog.log('Attempting login for:', email);

      // Make API call to backend
      const response = await apiClient.login({ email, password });

      if (response.success && response.data) {
        // Extract token and user data from response
        const authData: AuthToken = {
          access_token: response.data.access_token,
          refresh_token: response.data.refresh_token,
          expires_in: response.data.expires_in || 3600,
          token_type: response.data.token_type || 'Bearer',
        };

        // Extract user info from response
        const userInfo: UserInfo = {
          id: response.data.user?.id || response.data.id,
          email: response.data.user?.email || email,
          name: response.data.user?.name || 'User',
          company_id: response.data.user?.company_id || response.data.company_id,
          company_name: response.data.user?.company_name || response.data.company_name || '',
          role: response.data.user?.role || response.data.role || 'user',
          permissions: response.data.user?.permissions || response.data.permissions || [],
          subscription_type: response.data.user?.subscription_type || response.data.subscription_type,
          subscription_tier: response.data.user?.subscription_tier || response.data.subscription_tier,
          subscription_expires_at: response.data.user?.subscription_expires_at || response.data.subscription_expires_at,
        };

        tokenManager.setToken(authData, userInfo);

        devLog.log('Login successful for:', email);
        return { success: true };
      }

      // Login failed
      return {
        success: false,
        error: response.error || '이메일 또는 비밀번호가 올바르지 않습니다.',
      };
    } catch (error) {
      devLog.error('Login failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '로그인 중 오류가 발생했습니다.',
      };
    }
  },

  /**
   * Logout and clear all auth data
   */
  logout: async (): Promise<void> => {
    try {
      // Optionally call logout API endpoint
      // await apiClient.logout();

      tokenManager.clearToken();
      userManager.clearUserInfo();

      devLog.log('Logged out successfully');
    } catch (error) {
      devLog.error('Logout error:', error);
      // Clear local data even if API call fails
      tokenManager.clearToken();
      userManager.clearUserInfo();
    }
  },

  /**
   * Refresh authentication token
   */
  refreshToken: async (): Promise<boolean> => {
    try {
      const refreshToken = tokenManager.getRefreshToken();

      if (!refreshToken) {
        return false;
      }

      // This would make an API call to refresh the token
      // const response = await apiClient.refreshToken(refreshToken);

      // For now, just return false to trigger re-login
      return false;
    } catch (error) {
      devLog.error('Token refresh failed:', error);
      return false;
    }
  },
};

// Auto-logout on token expiry
export const setupAutoLogout = (): (() => void) => {
  const checkTokenValidity = () => {
    if (authState.isAuthenticated() && !tokenManager.isTokenValid()) {
      devLog.log('Token expired, logging out...');
      authActions.logout();

      // Optionally redirect to login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
  };

  // Check every minute
  const interval = setInterval(checkTokenValidity, 60000);

  // Return cleanup function
  return () => clearInterval(interval);
};

// Initialize auth state on app start
export const initializeAuth = (): AuthState => {
  const state = authState.getAuthState();

  if (import.meta.env.VITE_ENABLE_DEBUG_LOGS === 'true') {
    devLog.log('Auth state initialized:', {
      isAuthenticated: state.isAuthenticated,
      user: state.user?.email,
      tokenExpiry: state.expiresAt ? new Date(state.expiresAt).toISOString() : null,
    });
  }

  return state;
};

// Convenience function to get company ID
export const getCompanyId = (): string | null => authState.getCompanyId();