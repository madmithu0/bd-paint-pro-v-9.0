import React, { createContext, useState, useEffect, useCallback } from 'react';
import axiosInstance from '../api/axiosConfig';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  useEffect(() => {
    const initAuth = () => {
      try {
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('accessToken');
        if (storedUser && token) {
          setUser(JSON.parse(storedUser));
        } else {
          logout();
        }
      } catch (error) {
        logout();
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, [logout]);

  const login = async (name, password) => {
    const response = await axiosInstance.post('/auth/login', {
      name: name.trim(),
      password,
    });

    if (response.data?.success) {
      const { user: userData, accessToken, refreshToken } = response.data;
      localStorage.setItem('accessToken', accessToken);
      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken);
      }
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    }

    return response.data;
  };
  const signup = async (signupPayload) => {
    const payload = {
      ...signupPayload,
      name: signupPayload.name.trim(),
    };

    const response = await axiosInstance.post('/auth/signup', payload);

    if (response.data?.success) {
      const { user: userData, accessToken, refreshToken } = response.data;
      localStorage.setItem('accessToken', accessToken);
      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken);
      }
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    }

    return response.data;
  };

  const updateUserWalletState = useCallback((updatedWalletAccounts) => {
    setUser((prevUser) => {
      if (!prevUser) return null;
      const hasVerifiedWallet = Array.isArray(updatedWalletAccounts)
        ? updatedWalletAccounts.some((w) => w.isVerified === true)
        : false;

      const updatedUser = {
        ...prevUser,
        walletAccounts: updatedWalletAccounts,
        hasVerifiedWallet,
      };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      return updatedUser;
    });
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const response = await axiosInstance.get('/users/me');
      if (response.data?.success && response.data?.user) {
        const freshUser = {
          ...response.data.user,
          hasVerifiedWallet: Array.isArray(response.data.user.walletAccounts)
            ? response.data.user.walletAccounts.some((w) => w.isVerified === true)
            : false,
        };
        localStorage.setItem('user', JSON.stringify(freshUser));
        setUser(freshUser);
      }
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        logout();
      }
    }
  }, [logout]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        signup,
        logout,
        updateUserWalletState,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
