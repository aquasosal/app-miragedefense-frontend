// Auth Token Refresh Utility
// Automatically handles token refresh using refresh tokens

import { API_ENDPOINTS, AUTH_CONFIG, buildApiUrl } from '../config/api';

interface RefreshTokenResponse {
  success: boolean;
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  token_type?: string;
  message?: string;
}

let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

// Subscribe to token refresh completion
const subscribeTokenRefresh = (callback: (token: string) => void) => {
  refreshSubscribers.push(callback);
};

// Notify all subscribers when refresh completes
const onRefreshComplete = (token: string) => {
  refreshSubscribers.forEach(callback => callback(token));
  refreshSubscribers = [];
};

/**
 * Refresh the access token using the refresh token
 */
export const refreshAccessToken = async (): Promise<string | null> => {
  const refreshToken = localStorage.getItem(AUTH_CONFIG.REFRESH_TOKEN_KEY);

  if (!refreshToken) {
    console.error('No refresh token available');
    return null;
  }

  // If already refreshing, wait for the current refresh to complete
  if (isRefreshing) {
    return new Promise((resolve) => {
      subscribeTokenRefresh((token: string) => {
        resolve(token);
      });
    });
  }

  isRefreshing = true;

  try {
    const response = await fetch(buildApiUrl(API_ENDPOINTS.AUTH.REFRESH), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        refresh_token: refreshToken,
      }),
    });

    const data: RefreshTokenResponse = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Failed to refresh token');
    }

    if (data.access_token && data.refresh_token) {
      // Store new tokens
      localStorage.setItem(AUTH_CONFIG.TOKEN_KEY, data.access_token);
      localStorage.setItem(AUTH_CONFIG.REFRESH_TOKEN_KEY, data.refresh_token);

      // Store token expiry time (15 minutes from now)
      const expiryTime = Date.now() + (data.expires_in || 900) * 1000;
      localStorage.setItem(AUTH_CONFIG.TOKEN_EXPIRY_KEY, expiryTime.toString());

      // Notify all waiting requests
      onRefreshComplete(data.access_token);

      return data.access_token;
    }

    throw new Error('Invalid refresh token response');
  } catch (error) {
    console.error('Token refresh failed:', error);

    // Clear tokens and redirect to login
    localStorage.removeItem(AUTH_CONFIG.TOKEN_KEY);
    localStorage.removeItem(AUTH_CONFIG.REFRESH_TOKEN_KEY);
    localStorage.removeItem(AUTH_CONFIG.TOKEN_EXPIRY_KEY);

    // Notify subscribers of failure
    onRefreshComplete('');

    return null;
  } finally {
    isRefreshing = false;
  }
};

/**
 * Check if the token needs to be refreshed
 * Returns true if token will expire in less than 2 minutes
 */
export const shouldRefreshToken = (): boolean => {
  const expiryTime = localStorage.getItem(AUTH_CONFIG.TOKEN_EXPIRY_KEY);

  if (!expiryTime) {
    return false;
  }

  const expiryTimestamp = parseInt(expiryTime, 10);
  const currentTime = Date.now();

  // Refresh if token expires in less than 2 minutes (120 seconds)
  const timeUntilExpiry = expiryTimestamp - currentTime;
  return timeUntilExpiry < 120000; // 2 minutes in milliseconds
};

/**
 * Automatically refresh token if needed before making API calls
 */
export const ensureValidToken = async (): Promise<string | null> => {
  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);

  if (!token) {
    return null;
  }

  // Check if token needs refresh
  if (shouldRefreshToken()) {
    return await refreshAccessToken();
  }

  return token;
};

/**
 * Set up automatic token refresh interval
 * Checks every minute if token needs refreshing
 */
export const setupTokenRefreshInterval = (): NodeJS.Timeout => {
  return setInterval(async () => {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);

    if (token && shouldRefreshToken()) {
      console.log('Auto-refreshing access token...');
      await refreshAccessToken();
    }
  }, 60000); // Check every 1 minute
};

/**
 * Clean up token refresh interval
 */
export const clearTokenRefreshInterval = (intervalId: NodeJS.Timeout) => {
  clearInterval(intervalId);
};
