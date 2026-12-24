const Project = require('../models/Project');
const Task = require('../models/Task');
const Activity = require('../models/Activity');

const getAccessibleProjectFilter = async (user) => {
  if (user.role === 'ADMIN') {
    return null; // All projects
  }
  const projects = await Project.find({
    $or: [{ owner: user._id }, { members: user._id }],
  }).select('_id');
  return projects.map((p) => p._id);
};

const getOverview = async (user) => {
  const projectIds = await getAccessibleProjectFilter(user);
  const projectQuery = projectIds === null ? {} : { _id: { $in: projectIds } };
  const taskQuery = projectIds === null ? {} : { project: { $in: projectIds } };

  const now = new Date();

  const [totalProjects, totalTasks, completedTasks, overdueTasks] = await Promise.all([
    Project.countDocuments(projectQuery),
    Task.countDocuments(taskQuery),
    Task.countDocuments({ ...taskQuery, status: 'COMPLETED' }),
    Task.countDocuments({
      ...taskQuery,
      status: { $ne: 'COMPLETED' },
      dueDate: { $lt: now },
    }),
  ]);

  const pendingTasks = totalTasks - completedTasks;

  return {
    totalProjects,
    totalTasks,
    completedTasks,
    pendingTasks,
    overdueTasks,
  };
};

const getTaskStatistics = async (user) => {
  const projectIds = await getAccessibleProjectFilter(user);
  const matchStage = projectIds === null ? {} : { project: { $in: projectIds } };

  const [statusCounts, priorityCounts] = await Promise.all([
    Task.aggregate([
      { $match: matchStage },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Task.aggregate([
      { $match: matchStage },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),
  ]);

  const statusOrder = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED'];
  const statusLabels = {
    TODO: 'To Do',
    IN_PROGRESS: 'In Progress',
    IN_REVIEW: 'In Review',
    COMPLETED: 'Completed',
  };
  const statusMap = Object.fromEntries(statusCounts.map((s) => [s._id, s.count]));
  const byStatus = statusOrder.map((key) => ({
    status: key,
    label: statusLabels[key],
    count: statusMap[key] || 0,
  }));

  const priorityOrder = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
  const priorityMap = Object.fromEntries(priorityCounts.map((p) => [p._id, p.count]));
  const byPriority = priorityOrder.map((key) => ({
    priority: key,
    label: key.charAt(0) + key.slice(1).toLowerCase(),
    count: priorityMap[key] || 0,
  }));

  return { byStatus, byPriority };
};

const getRecentActivity = async (user) => {
  const projectIds = await getAccessibleProjectFilter(user);
  const query = projectIds === null ? {} : { project: { $in: projectIds } };

  return Activity.find(query)
    .sort({ createdAt: -1 })
    .limit(10)
    .populate('actor', 'name email avatar role')
    .populate('project', 'name')
    .populate('task', 'title');
};

const getUpcomingDeadlines = async (user) => {
  const projectIds = await getAccessibleProjectFilter(user);
  const query = {
    ...(projectIds === null ? {} : { project: { $in: projectIds } }),
    status: { $ne: 'COMPLETED' },
    dueDate: { $ne: null },
  };

  return Task.find(query)
    .sort({ dueDate: 1 })
    .limit(8)
    .populate('project', 'name')
    .populate('assignedTo', 'name email');
};

module.exports = {
  getAccessibleProjectFilter,
  getOverview,
  getTaskStatistics,
  getRecentActivity,
  getUpcomingDeadlines,
};
