import api from './api';

export const commentService = {
  getByTask: async (taskId, params = {}) => {
    const { data } = await api.get(`/tasks/${taskId}/comments`, { params });
    return data.data;
  },
  create: async (taskId, content) => {
    const { data } = await api.post(`/tasks/${taskId}/comments`, { content });
    return data.data.comment;
  },
  remove: async (commentId) => {
    await api.delete(`/comments/${commentId}`);
  },
};
