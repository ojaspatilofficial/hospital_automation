/**
 * Authentication API
 * Handles login, token management, and OAuth
 */

import apiClient, { handleApiError } from './client';

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: {
    user_id: string;
    username: string;
    email: string;
    full_name: string;
    role: 'admin' | 'doctor' | 'staff' | 'patient';
  };
}

export interface UserInfo {
  user: {
    user_id: string;
    username: string;
    email: string;
    full_name: string;
    role: string;
  };
  authenticated: boolean;
  timestamp: string;
}

/**
 * Login with username and password
 */
export const login = async (username: string, password: string): Promise<AuthResponse> => {
  try {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);

    const response = await apiClient.post('/token', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get current user information
 */
export const getCurrentUser = async (): Promise<UserInfo> => {
  try {
    const response = await apiClient.get('/auth/me');
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Refresh access token
 */
export const refreshToken = async (): Promise<AuthResponse> => {
  try {
    const response = await apiClient.post('/auth/refresh');
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Logout (client-side only - clear token)
 */
export const logout = () => {
  // Clear tokens from storage
  if (typeof window !== 'undefined') {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
  }
};

/**
 * Google OAuth Login - Redirect to backend OAuth endpoint
 */
export const loginWithGoogle = () => {
  if (typeof window !== 'undefined') {
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/auth/google/login`;
  }
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = (): boolean => {
  if (typeof window === 'undefined') return false;
  const token = localStorage.getItem('access_token');
  return !!token;
};

export const authAPI = {
  login,
  getCurrentUser,
  refreshToken,
  logout,
  loginWithGoogle,
  isAuthenticated,
};
