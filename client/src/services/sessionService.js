import apiRequest from './api.js';

export const sessionService = {
  getSessions: async (dayOfWeek) => {
    const query = dayOfWeek && dayOfWeek !== 'All' ? `?dayOfWeek=${dayOfWeek}` : '';
    return await apiRequest(`/sessions${query}`, { method: 'GET' });
  },

  createSession: async (sessionData) => {
    return await apiRequest('/sessions', {
      method: 'POST',
      body: sessionData,
    });
  },

  createBulkSessions: async (sessions, dayOfWeek) => {
    return await apiRequest('/sessions/bulk', {
      method: 'POST',
      body: { sessions, dayOfWeek },
    });
  },

  updateSession: async (id, sessionData) => {
    return await apiRequest(`/sessions/${id}`, {
      method: 'PUT',
      body: sessionData,
    });
  },

  deleteSession: async (id) => {
    return await apiRequest(`/sessions/${id}`, {
      method: 'DELETE',
    });
  },
};
