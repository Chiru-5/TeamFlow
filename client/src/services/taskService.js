import api from './api';

export const taskService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/tasks', { params });
    return data.data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/tasks/${id}`);
    return data.data.task;
  },
  create: async (payload) => {
    const { data } = await api.post('/tasks', payload);
    return data.data.task;
  },
  update: async (id, payload) => {
    const { data } = await api.patch(`/tasks/${id}`, payload);
    return data.data.task;
  },
  updateStatus: async (id, status) => {
    const { data } = await api.patch(`/tasks/${id}/status`, { status });
    return data.data.task;
  },
  remove: async (id) => {
    await api.delete(`/tasks/${id}`);
  },
};
