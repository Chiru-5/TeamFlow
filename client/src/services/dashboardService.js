import api from './api';

export const dashboardService = {
  getOverview: async () => {
    const { data } = await api.get('/dashboard/overview');
    return data.data;
  },
  getTaskStatistics: async () => {
    const { data } = await api.get('/dashboard/task-statistics');
    return data.data;
  },
  getRecentActivity: async () => {
    const { data } = await api.get('/dashboard/recent-activity');
    return data.data.activities;
  },
  getUpcomingDeadlines: async () => {
    const { data } = await api.get('/dashboard/upcoming-deadlines');
    return data.data.tasks;
  },
};
