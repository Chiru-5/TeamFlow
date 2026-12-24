const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');
const dashboardService = require('../services/dashboardService');

const getOverview = asyncHandler(async (req, res) => {
  const overview = await dashboardService.getOverview(req.user);
  sendResponse(res, 200, 'Dashboard overview retrieved', overview);
});

const getTaskStatistics = asyncHandler(async (req, res) => {
  const stats = await dashboardService.getTaskStatistics(req.user);
  sendResponse(res, 200, 'Task statistics retrieved', stats);
});

const getRecentActivity = asyncHandler(async (req, res) => {
  const activities = await dashboardService.getRecentActivity(req.user);
  sendResponse(res, 200, 'Recent activity retrieved', { activities });
});

const getUpcomingDeadlines = asyncHandler(async (req, res) => {
  const tasks = await dashboardService.getUpcomingDeadlines(req.user);
  sendResponse(res, 200, 'Upcoming deadlines retrieved', { tasks });
});

module.exports = {
  getOverview,
  getTaskStatistics,
  getRecentActivity,
  getUpcomingDeadlines,
};
