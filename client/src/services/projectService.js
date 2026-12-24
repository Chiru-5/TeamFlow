import api from './api';

export const projectService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/projects', { params });
    return data.data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/projects/${id}`);
    return data.data.project;
  },
  create: async (payload) => {
    const { data } = await api.post('/projects', payload);
    return data.data.project;
  },
  update: async (id, payload) => {
    const { data } = await api.patch(`/projects/${id}`, payload);
    return data.data.project;
  },
  remove: async (id) => {
    await api.delete(`/projects/${id}`);
  },
  addMember: async (projectId, userId) => {
    const { data } = await api.post(`/projects/${projectId}/members`, { userId });
    return data.data.project;
  },
  removeMember: async (projectId, userId) => {
    const { data } = await api.delete(`/projects/${projectId}/members/${userId}`);
    return data.data.project;
  },
};
