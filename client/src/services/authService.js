import apiRequest from './api.js';

export const authService = {
  register: async (userData) => {
    return await apiRequest('/auth/register', {
      method: 'POST',
      body: userData,
    });
  },

  login: async (credentials) => {
    return await apiRequest('/auth/login', {
      method: 'POST',
      body: credentials,
    });
  },

  getMe: async () => {
    return await apiRequest('/auth/me', {
      method: 'GET',
    });
  },

  updateProfile: async (profileData) => {
    return await apiRequest('/auth/profile', {
      method: 'PUT',
      body: profileData,
    });
  },

  completeOnboarding: async (onboardingData) => {
    return await apiRequest('/auth/onboarding', {
      method: 'POST',
      body: onboardingData,
    });
  },

  getDashboardSummary: async () => {
    return await apiRequest('/auth/dashboard', {
      method: 'GET',
    });
  },

  regenerateCurriculum: async () => {
    return await apiRequest('/auth/regenerate-curriculum', {
      method: 'POST',
    });
  },
};

