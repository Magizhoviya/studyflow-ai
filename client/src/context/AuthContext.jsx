import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService.js';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('studyflow_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('studyflow_token');
      if (token) {
        try {
          const res = await authService.getMe();
          if (res && res.user) {
            setUser(res.user);
            localStorage.setItem('studyflow_user', JSON.stringify(res.user));
          }
        } catch (err) {
          console.warn('[AuthContext] Session expired or invalid:', err.message);
          localStorage.removeItem('studyflow_token');
          localStorage.removeItem('studyflow_user');
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const data = await authService.login({ email, password });
    if (data.token && data.user) {
      localStorage.setItem('studyflow_token', data.token);
      localStorage.setItem('studyflow_user', JSON.stringify(data.user));
      setUser(data.user);
    }
    return data;
  };

  const register = async (name, email, password, confirmPassword) => {
    const data = await authService.register({ name, email, password, confirmPassword });
    if (data.token && data.user) {
      localStorage.setItem('studyflow_token', data.token);
      localStorage.setItem('studyflow_user', JSON.stringify(data.user));
      setUser(data.user);
    }
    return data;
  };

  const completeOnboarding = async (onboardingData) => {
    const data = await authService.completeOnboarding(onboardingData);
    if (data.user) {
      setUser(data.user);
      localStorage.setItem('studyflow_user', JSON.stringify(data.user));
    }
    return data;
  };

  const updateProfile = async (profileData) => {
    const data = await authService.updateProfile(profileData);
    if (data.user) {
      setUser(data.user);
      localStorage.setItem('studyflow_user', JSON.stringify(data.user));
    }
    return data;
  };

  const refreshUser = async () => {
    try {
      const res = await authService.getMe();
      if (res && res.user) {
        setUser(res.user);
        localStorage.setItem('studyflow_user', JSON.stringify(res.user));
        return res.user;
      }
    } catch (err) {
      console.warn('Failed to refresh user:', err.message);
    }
  };

  const regenerateCurriculum = async () => {
    const data = await authService.regenerateCurriculum();
    await refreshUser();
    return data;
  };

  const logout = () => {
    localStorage.removeItem('studyflow_token');
    localStorage.removeItem('studyflow_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        completeOnboarding,
        updateProfile,
        refreshUser,
        regenerateCurriculum,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );

};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
