import apiRequest from './api.js';

export const subjectService = {
  getSubjects: async () => {
    return await apiRequest('/subjects', { method: 'GET' });
  },

  createSubject: async (subjectData) => {
    return await apiRequest('/subjects', {
      method: 'POST',
      body: subjectData,
    });
  },

  updateSubject: async (id, subjectData) => {
    return await apiRequest(`/subjects/${id}`, {
      method: 'PUT',
      body: subjectData,
    });
  },

  toggleTopic: async (subjectId, topicId) => {
    return await apiRequest(`/subjects/${subjectId}/topics/${topicId}/toggle`, {
      method: 'POST',
    });
  },

  deleteSubject: async (id) => {
    return await apiRequest(`/subjects/${id}`, {
      method: 'DELETE',
    });
  },
};
