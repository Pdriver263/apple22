import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api'; // আপনার API সার্ভিস ইম্পোর্ট করুন

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // টোকেন ভ্যালিডেট করার ফাংশন
  const validateToken = useCallback(async (token) => {
    try {
      // টোকেন ভ্যালিডেশনের জন্য API কল
      const response = await api.get('/auth/validate', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      return response.data.valid;
    } catch (err) {
      console.error('Token validation failed:', err);
      return false;
    }
  }, []);

  // ইউজার ডেটা লোড করার ফাংশন
  const loadUserData = useCallback(async () => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      try {
        // টোকেন ভ্যালিডেশন চেক
        const isValid = await validateToken(token);
        
        if (isValid) {
          setUser(JSON.parse(userData));
        } else {
          // টোকেন অবৈধ হলে ডেটা ক্লিয়ার করুন
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      } catch (err) {
        console.error('Error loading user data:', err);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    
    setLoading(false);
  }, [validateToken]);

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  // লগইন ফাংশন
  const login = async (credentials) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.post('/auth/login', credentials);
      const { user: userData, token } = response.data;
      
      // ডেটা স্টোরেজে সেভ করুন
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      
      // স্টেট আপডেট করুন
      setUser(userData);
      
      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Login failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  // রেজিস্টার ফাংশন
  const register = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.post('/auth/register', userData);
      const { user: newUser, token } = response.data;
      
      // ডেটা স্টোরেজে সেভ করুন
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(newUser));
      
      // স্টেট আপডেট করুন
      setUser(newUser);
      
      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Registration failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  // লগআউট ফাংশন
  const logout = async () => {
    try {
      // সার্ভারে লগআউট নোটিফাই করুন (ঐচ্ছিক)
      await api.post('/auth/logout', {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
    } catch (err) {
      console.error('Logout API error:', err);
      // API এররে হলেও লোকাল ডেটা ক্লিয়ার করুন
    } finally {
      // লোকাল স্টোরেজ ক্লিয়ার করুন
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('bookingData');
      localStorage.removeItem('searchFilters');
      
      // স্টেট ক্লিয়ার করুন
      setUser(null);
      setError(null);
    }
  };

  // ইউজার ডেটা আপডেট ফাংশন
  const updateUser = (updatedUserData) => {
    const mergedUserData = { ...user, ...updatedUserData };
    localStorage.setItem('user', JSON.stringify(mergedUserData));
    setUser(mergedUserData);
  };

  // টোকেন রিফ্রেশ ফাংশন
  const refreshToken = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await api.post('/auth/refresh', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const newToken = response.data.token;
      localStorage.setItem('token', newToken);
      
      return newToken;
    } catch (err) {
      console.error('Token refresh failed:', err);
      logout();
      return null;
    }
  };

  // রোল চেক করার হেল্পার ফাংশন
  const hasRole = (role) => {
    return user?.role === role;
  };

  // যেকোনো রোলের অ্যারে চেক করার ফাংশন
  const hasAnyRole = (roles) => {
    return roles.includes(user?.role);
  };

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    isGuest: user?.role === 'guest',
    isHost: user?.role === 'host',
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
    updateUser,
    refreshToken,
    hasRole,
    hasAnyRole,
    clearError: () => setError(null)
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// হুক হিসাবে ব্যবহারের জন্য আরও ইউটিলিটি ফাংশন
export const useAuthActions = () => {
  const { login, register, logout, updateUser, refreshToken } = useAuth();
  return { login, register, logout, updateUser, refreshToken };
};

export const useAuthUser = () => {
  const { user, isAuthenticated, isGuest, isHost, isAdmin } = useAuth();
  return { user, isAuthenticated, isGuest, isHost, isAdmin };
};

export const useAuthStatus = () => {
  const { loading, error, clearError } = useAuth();
  return { loading, error, clearError };
};