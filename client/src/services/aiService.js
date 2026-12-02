import apiRequest from './api.js';

export const aiService = {
  generateStudyPlan: async (planParams) => {
    return await apiRequest('/ai/study-plan', {
      method: 'POST',
      body: planParams,
    });
  },

  generateGoalBreakdown: async (goal, level) => {
    return await apiRequest('/ai/goal-breakdown', {
      method: 'POST',
      body: { goal, level },
    });
  },

  askAssistant: async (question, history = []) => {
    return await apiRequest('/ai/assistant', {
      method: 'POST',
      body: { question, history },
    });
  },

  getDailyInsight: async () => {
    return await apiRequest('/ai/daily-insight', {
      method: 'GET',
    });
  },
};
