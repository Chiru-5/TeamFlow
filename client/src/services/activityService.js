import api from './api';

export const activityService = {
  getFeed: async (params = {}) => {
    const { data } = await api.get('/activity', { params });
    return data.data;
  },
};
