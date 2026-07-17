import { jwtDecode } from 'jwt-decode';
import { API_CONFIG } from '../config/api';

interface DecodedToken {
  userId: number;
  username: string;
  role: string;
  iat: number;
  exp: number;
}

export const isTokenExpired = (token: string): boolean => {
  try {
    const decoded: DecodedToken = jwtDecode(token);
    const currentTime = Date.now() / 1000; // Convert to seconds
    return decoded.exp < currentTime;
  } catch (error) {
    console.warn('Failed to decode token:', error);
    return true; // Assume expired if we can't decode
  }
};

export const getTokenExpiryTime = (token: string): number | null => {
  try {
    const decoded: DecodedToken = jwtDecode(token);
    return decoded.exp * 1000; // Convert to milliseconds
  } catch (error) {
    console.warn('Failed to get token expiry:', error);
    return null;
  }
};

export const getValidToken = async (): Promise<string | null> => {
  try {
    const token = localStorage.getItem('token');
    
    if (!token) {
      console.log('AUTH SERVICE - No token found');
      return null;
    }

    if (isTokenExpired(token)) {
      console.log('AUTH SERVICE - Token expired, removing');
      localStorage.removeItem('token');
      return null;
    }

    console.log('AUTH SERVICE - Token is valid');
    return token;
  } catch (error) {
    console.error('AUTH SERVICE - Error getting valid token:', error);
    return null;
  }
};

export const setAuthToken = async (token: string): Promise<void> => {
  try {
    localStorage.setItem('token', token);
    console.log('AUTH SERVICE - Token saved successfully');
    
    // Log token expiry for debugging
    const expiryTime = getTokenExpiryTime(token);
    if (expiryTime) {
      const timeUntilExpiry = expiryTime - Date.now();
      console.log(`AUTH SERVICE - Token expires in ${Math.floor(timeUntilExpiry / 60000)} minutes`);
    }
  } catch (error) {
    console.error('AUTH SERVICE - Error saving token:', error);
    throw error;
  }
};

export const clearAuthToken = async (): Promise<void> => {
  try {
    localStorage.removeItem('token');
    console.log('AUTH SERVICE - Token cleared');
  } catch (error) {
    console.error('AUTH SERVICE - Error clearing token:', error);
    throw error;
  }
};

export const getUserFromToken = (token: string): DecodedToken | null => {
  try {
    if (!token) {
      console.warn('AUTH SERVICE - No token provided to getUserFromToken');
      return null;
    }
    const decoded: DecodedToken = jwtDecode(token);
    return decoded;
  } catch (error) {
    console.warn('AUTH SERVICE - Failed to decode user from token:', error);
    return null;
  }
};

export const getRemainingTokenTime = async (): Promise<number> => {
  try {
    const token = localStorage.getItem('token');
    if (!token) return 0;
    
    const expiryTime = getTokenExpiryTime(token);
    if (!expiryTime) return 0;
    
    const remaining = expiryTime - Date.now();
    return Math.max(0, remaining);
  } catch (error) {
    console.error('AUTH SERVICE - Error getting remaining token time:', error);
    return 0;
  }
};

// Check if token will expire within the next X minutes
export const isTokenExpiringSoon = async (minutes: number = 5): Promise<boolean> => {
  try {
    const remainingTime = await getRemainingTokenTime();
    const fiveMinutesInMs = minutes * 60 * 1000;
    return remainingTime < fiveMinutesInMs && remainingTime > 0;
  } catch (error) {
    console.error('AUTH SERVICE - Error checking if token expiring soon:', error);
    return false;
  }
};

// Refresh token management
export const getRefreshToken = async (): Promise<string | null> => {
  try {
    const refreshToken = localStorage.getItem('refreshToken');
    return refreshToken;
  } catch (error) {
    console.error('AUTH SERVICE - Error getting refresh token:', error);
    return null;
  }
};

export const setRefreshToken = async (refreshToken: string): Promise<void> => {
  try {
    localStorage.setItem('refreshToken', refreshToken);
    console.log('AUTH SERVICE - Refresh token saved successfully');
  } catch (error) {
    console.error('AUTH SERVICE - Error saving refresh token:', error);
    throw error;
  }
};

export const clearRefreshToken = async (): Promise<void> => {
  try {
    localStorage.removeItem('refreshToken');
    console.log('AUTH SERVICE - Refresh token cleared');
  } catch (error) {
    console.error('AUTH SERVICE - Error clearing refresh token:', error);
    throw error;
  }
};

// Clear all authentication data
export const clearAllAuthData = async (): Promise<void> => {
  try {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    console.log('AUTH SERVICE - All auth data cleared');
  } catch (error) {
    console.error('AUTH SERVICE - Error clearing all auth data:', error);
    throw error;
  }
};

// Refresh access token using refresh token
export const refreshAccessToken = async (): Promise<string | null> => {
  try {
    const refreshToken = await getRefreshToken();
    
    if (!refreshToken) {
      console.warn('AUTH SERVICE - No refresh token available');
      return null;
    }
    
    console.log('AUTH SERVICE - Refreshing access token...');
    
    const response = await fetch(`${API_CONFIG.BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('AUTH SERVICE - Refresh token response error:', errorData);
      throw new Error(errorData.error || 'Refresh token failed');
    }
    
    const data = await response.json();
    
    if (data.token) {
      await setAuthToken(data.token);
      
      // Update refresh token if provided (token rotation)
      if (data.refreshToken) {
        await setRefreshToken(data.refreshToken);
      }
      
      console.log('AUTH SERVICE - Access token refreshed successfully');
      return data.token;
    }
    
    throw new Error('No token received from refresh endpoint');
  } catch (error) {
    console.error('AUTH SERVICE - Failed to refresh access token:', error);
    
    // Clear tokens on refresh failure
    try {
      await clearAuthToken();
      await clearRefreshToken();
    } catch (clearError) {
      console.error('AUTH SERVICE - Error clearing tokens:', clearError);
    }
    
    return null;
  }
};

// Check if refresh token is valid
export const isRefreshTokenValid = async (): Promise<boolean> => {
  try {
    const refreshToken = await getRefreshToken();
    return !!refreshToken;
  } catch (error) {
    console.error('AUTH SERVICE - Error checking refresh token validity:', error);
    return false;
  }
};

// Initialize auth state safely
export const initializeAuth = async (): Promise<{ user: DecodedToken | null; token: string | null }> => {
  try {
    console.log('AUTH SERVICE - Initializing auth state...');
    
    // Try to get valid token
    const token = await getValidToken();
    
    if (token) {
      console.log('AUTH SERVICE - Valid token found, getting user data...');
      const user = getUserFromToken(token);
      return { user, token };
    }
    
    console.log('AUTH SERVICE - No valid token, trying refresh...');
    const refreshedToken = await refreshAccessToken();
    
    if (refreshedToken) {
      const user = getUserFromToken(refreshedToken);
      return { user, token: refreshedToken };
    }
    
    console.log('AUTH SERVICE - No valid authentication found');
    return { user: null, token: null };
  } catch (error) {
    console.error('AUTH SERVICE - Auth initialization failed:', error);
    // Clear any corrupted data
    try {
      await clearAuthToken();
      await clearRefreshToken();
    } catch (clearError) {
      console.error('AUTH SERVICE - Error clearing tokens during init:', clearError);
    }
    return { user: null, token: null };
  }
};

// Complete token refresh with fallback
export const ensureValidToken = async (): Promise<string | null> => {
  try {
    // First, try to get existing valid token
    const token = await getValidToken();
    if (token) {
      return token;
    }
    
    // If no valid token, try to refresh
    console.log('AUTH SERVICE - No valid token, attempting refresh...');
    const refreshedToken = await refreshAccessToken();
    
    if (refreshedToken) {
      return refreshedToken;
    }
    
    // If refresh fails, clear everything
    console.warn('AUTH SERVICE - Token refresh failed, clearing auth data');
    await clearAuthToken();
    await clearRefreshToken();
    
    return null;
  } catch (error) {
    console.error('AUTH SERVICE - Error ensuring valid token:', error);
    await clearAuthToken();
    await clearRefreshToken();
    return null;
  }
};
