import apiRequest from './api.js';

export const taskService = {
  getTasks: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.status && filters.status !== 'all') params.append('status', filters.status);
    if (filters.subject && filters.subject !== 'All') params.append('subject', filters.subject);
    if (filters.priority && filters.priority !== 'All') params.append('priority', filters.priority);
    if (filters.sort) params.append('sort', filters.sort);
    if (filters.order) params.append('order', filters.order);

    const queryString = params.toString() ? `?${params.toString()}` : '';
    return await apiRequest(`/tasks${queryString}`, { method: 'GET' });
  },

  createTask: async (taskData) => {
    return await apiRequest('/tasks', {
      method: 'POST',
      body: taskData,
    });
  },

  createBulkTasks: async (tasks) => {
    return await apiRequest('/tasks/bulk', {
      method: 'POST',
      body: { tasks },
    });
  },

  updateTask: async (id, taskData) => {
    return await apiRequest(`/tasks/${id}`, {
      method: 'PUT',
      body: taskData,
    });
  },

  deleteTask: async (id) => {
    return await apiRequest(`/tasks/${id}`, {
      method: 'DELETE',
    });
  },

  getTaskStats: async () => {
    return await apiRequest('/tasks/stats', {
      method: 'GET',
    });
  },
};
