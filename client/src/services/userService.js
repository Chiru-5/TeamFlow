import api from './api';

export const userService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/users', { params });
    return data.data;
  },
  updateProfile: async (payload) => {
    const { data } = await api.patch('/users/profile', payload);
    return data.data.user;
  },
  changePassword: async (payload) => {
    await api.patch('/users/password', payload);
  },
};
