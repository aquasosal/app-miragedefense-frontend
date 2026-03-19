import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authState, authActions, tokenManager, setupAutoLogout } from '../utils/auth';
import type { UserInfo } from '../utils/auth';

interface AuthContextType {
  // Authentication state
  isAuthenticated: boolean;
  user: UserInfo | null;
  loading: boolean;

  // Authentication actions
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<boolean>;

  // User info helpers
  hasPermission: (permission: string) => boolean;
  hasRole: (role: UserInfo['role']) => boolean;
  getCompanyId: () => string | null;

  // Token management
  isTokenValid: () => boolean;
  getToken: () => string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize authentication state on mount
  const initializeAuth = useCallback(() => {
    try {
      const isValidToken = tokenManager.isTokenValid();
      const userData = authState.getCurrentUser();

      // IMPORTANT: Only set authenticated if BOTH token is valid AND user data exists
      const isAuth = isValidToken && userData !== null;

      setIsAuthenticated(isAuth);
      setUser(userData);

      console.log('🔐 Auth initialized:', {
        isAuthenticated: isAuth,
        hasToken: !!tokenManager.getToken(),
        hasUser: !!userData,
        user: userData?.email,
      });
    } catch (error) {
      console.error('❌ Auth initialization failed:', error);
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Login function
  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);

    try {
      const result = await authActions.login(email, password);

      if (result.success) {
        const userData = authState.getCurrentUser();
        setIsAuthenticated(true);
        setUser(userData);

        console.log('✅ Login successful:', userData?.email);
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }

      return result;
    } catch (error) {
      console.error('❌ Login error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Login failed'
      };
    } finally {
      setLoading(false);
    }
  }, []);

  // Logout function
  const logout = useCallback(async () => {
    setLoading(true);

    try {
      await authActions.logout();
      setIsAuthenticated(false);
      setUser(null);

      console.log('✅ Logout successful');
    } catch (error) {
      console.error('❌ Logout error:', error);
      // Force logout even if API call fails
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Refresh token function
  const refreshToken = useCallback(async () => {
    try {
      const success = await authActions.refreshToken();

      if (success) {
        const userData = authState.getCurrentUser();
        setIsAuthenticated(true);
        setUser(userData);
        console.log('✅ Token refreshed successfully');
      } else {
        // Token refresh failed, logout user
        await logout();
        console.log('❌ Token refresh failed, logging out');
      }

      return success;
    } catch (error) {
      console.error('❌ Token refresh error:', error);
      await logout();
      return false;
    }
  }, [logout]);

  // Permission check
  const hasPermission = useCallback((permission: string) => {
    return authState.hasPermission(user, permission);
  }, [user]);

  // Role check
  const hasRole = useCallback((role: UserInfo['role']) => {
    return authState.hasRole(user, role);
  }, [user]);

  // Get company ID
  const getCompanyId = useCallback(() => {
    return authState.getCompanyId();
  }, []);

  // Token validation
  const isTokenValid = useCallback(() => {
    return tokenManager.isTokenValid();
  }, []);

  // Get token
  const getToken = useCallback(() => {
    return tokenManager.getToken();
  }, []);

  // Setup auto-logout and token refresh
  useEffect(() => {
    // Initialize auth state
    initializeAuth();

    // Setup auto-logout on token expiry
    const cleanupAutoLogout = setupAutoLogout();

    // Setup periodic token validation
    const checkTokenInterval = setInterval(() => {
      if (isAuthenticated && !tokenManager.isTokenValid()) {
        if (tokenManager.canRefreshToken()) {
          // Try to refresh token
          refreshToken();
        } else {
          // No refresh token available, logout
          logout();
        }
      }
    }, 60000); // Check every minute

    // Cleanup on unmount
    return () => {
      cleanupAutoLogout();
      clearInterval(checkTokenInterval);
    };
  }, [initializeAuth, isAuthenticated, refreshToken, logout]);

  // Listen for storage events (multi-tab logout)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'miragedefense_auth_token' && e.newValue === null) {
        // Token was removed in another tab, logout this tab too
        setIsAuthenticated(false);
        setUser(null);
        console.log('🔄 Logged out due to multi-tab logout');
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const contextValue: AuthContextType = {
    isAuthenticated,
    user,
    loading,
    login,
    logout,
    refreshToken,
    hasPermission,
    hasRole,
    getCompanyId,
    isTokenValid,
    getToken,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};

// Helper hook for permission-based rendering
export const usePermission = (permission: string) => {
  const { hasPermission } = useAuth();
  return hasPermission(permission);
};

// Helper hook for role-based rendering
export const useRole = (role: UserInfo['role']) => {
  const { hasRole } = useAuth();
  return hasRole(role);
};

// Higher-order component for permission-based rendering
export const withPermission = <P extends object>(
  Component: React.ComponentType<P>,
  permission: string,
  fallback?: React.ComponentType<P> | null
) => {
  return (props: P) => {
    const hasPermission = usePermission(permission);

    if (!hasPermission) {
      return fallback ? React.createElement(fallback, props) : null;
    }

    return React.createElement(Component, props);
  };
};

// Higher-order component for role-based rendering
export const withRole = <P extends object>(
  Component: React.ComponentType<P>,
  role: UserInfo['role'],
  fallback?: React.ComponentType<P> | null
) => {
  return (props: P) => {
    const hasRole = useRole(role);

    if (!hasRole) {
      return fallback ? React.createElement(fallback, props) : null;
    }

    return React.createElement(Component, props);
  };
};