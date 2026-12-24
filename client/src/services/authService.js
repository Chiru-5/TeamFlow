import api from './api';

export const authService = {
  register: async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    return data.data.user;
  },
  login: async (payload) => {
    const { data } = await api.post('/auth/login', payload);
    return data.data.user;
  },
  logout: async () => {
    await api.post('/auth/logout');
  },
  getMe: async () => {
    const { data } = await api.get('/auth/me');
    return data.data.user;
  },
};
