const Task = require('../models/Task');
const Project = require('../models/Project');
const Comment = require('../models/Comment');
const AppError = require('../utils/AppError');
const { parsePagination, buildPaginationMeta } = require('../utils/pagination');
const { logActivity } = require('./activityService');
const {
  isProjectMember,
  assertProjectAccess,
  assertProjectManageAccess,
} = require('./projectService');
const { getAccessibleProjectFilter } = require('./dashboardService');

const attachCommentCounts = async (tasks) => {
  if (tasks.length === 0) return [];
  const taskIds = tasks.map((t) => t._id);

  const counts = await Comment.aggregate([
    { $match: { task: { $in: taskIds } } },
    { $group: { _id: '$task', count: { $sum: 1 } } },
  ]);

  const countMap = Object.fromEntries(counts.map((c) => [c._id.toString(), c.count]));
  return tasks.map((t) => {
    const obj = t.toJSON ? t.toJSON() : t;
    return {
      ...obj,
      commentCount: countMap[obj._id.toString()] || 0,
    };
  });
};

const createTask = async (payload, user) => {
  const project = await Project.findById(payload.project);
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  assertProjectManageAccess(project, user);

  if (payload.assignedTo && !isProjectMember(project, payload.assignedTo)) {
    throw new AppError('Assigned user must belong to the project', 400);
  }

  const task = await Task.create({
    title: payload.title,
    description: payload.description || '',
    project: project._id,
    assignedTo: payload.assignedTo || null,
    createdBy: user._id,
    status: payload.status || 'TODO',
    priority: payload.priority || 'MEDIUM',
    dueDate: payload.dueDate || undefined,
    labels: payload.labels || [],
  });

  await logActivity({
    actor: user._id,
    project: project._id,
    task: task._id,
    action: 'TASK_CREATED',
    description: `Created task "${task.title}"`,
  });

  if (task.assignedTo) {
    await logActivity({
      actor: user._id,
      project: project._id,
      task: task._id,
      action: 'TASK_ASSIGNED',
      description: `Assigned task "${task.title}"`,
    });
  }

  return getTaskById(task._id, user);
};

const getTasks = async (user, query) => {
  const { page, limit, skip } = parsePagination(query, 20);
  const filter = {};

  if (query.project) {
    const project = await Project.findById(query.project);
    if (!project) {
      throw new AppError('Project not found', 404);
    }
    assertProjectAccess(project, user);
    filter.project = project._id;
  } else {
    const accessibleIds = await getAccessibleProjectFilter(user);
    if (accessibleIds !== null) {
      filter.project = { $in: accessibleIds };
    }
  }

  if (query.status && ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED'].includes(query.status)) {
    filter.status = query.status;
  }

  if (query.priority && ['LOW', 'MEDIUM', 'HIGH', 'URGENT'].includes(query.priority)) {
    filter.priority = query.priority;
  }

  if (query.assignedTo) {
    filter.assignedTo = query.assignedTo === 'me' ? user._id : query.assignedTo;
  }

  if (query.search) {
    const regex = new RegExp(query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const allowedSort = ['dueDate', 'priority', 'createdAt', 'updatedAt'];
  const sortField = allowedSort.includes(query.sortBy) ? query.sortBy : 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(limit)
      .populate('project', 'name status owner')
      .populate('assignedTo', 'name email role avatar')
      .populate('createdBy', 'name email'),
    Task.countDocuments(filter),
  ]);

  const items = await attachCommentCounts(tasks);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

const getTaskById = async (taskId, user) => {
  const task = await Task.findById(taskId)
    .populate('project', 'name status owner members')
    .populate('assignedTo', 'name email role avatar')
    .populate('createdBy', 'name email role');

  if (!task) {
    throw new AppError('Task not found', 404);
  }

  assertProjectAccess(task.project, user);
  const [enriched] = await attachCommentCounts([task]);
  return enriched;
};

const updateTask = async (taskId, payload, user) => {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  const project = await Project.findById(task.project);
  if (!project) {
    throw new AppError('Parent project not found', 404);
  }

  assertProjectManageAccess(project, user);

  if (payload.assignedTo && !isProjectMember(project, payload.assignedTo)) {
    throw new AppError('Assigned user must belong to the project', 400);
  }

  const prevAssignee = task.assignedTo?.toString() || null;
  const prevStatus = task.status;

  const allowedFields = [
    'title',
    'description',
    'assignedTo',
    'status',
    'priority',
    'dueDate',
    'labels',
  ];
  for (const field of allowedFields) {
    if (payload[field] !== undefined) {
      task[field] = payload[field];
    }
  }

  await task.save();

  const nextAssignee = task.assignedTo?.toString() || null;
  if (nextAssignee && nextAssignee !== prevAssignee) {
    await logActivity({
      actor: user._id,
      project: project._id,
      task: task._id,
      action: 'TASK_ASSIGNED',
      description: `Assigned task "${task.title}"`,
    });
  }

  if (task.status !== prevStatus) {
    await logActivity({
      actor: user._id,
      project: project._id,
      task: task._id,
      action: task.status === 'COMPLETED' ? 'TASK_COMPLETED' : 'TASK_STATUS_UPDATED',
      description: `Updated "${task.title}" status to ${task.status}`,
    });
  }

  return getTaskById(task._id, user);
};

const updateTaskStatus = async (taskId, status, user) => {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  const project = await Project.findById(task.project);
  if (!project) {
    throw new AppError('Parent project not found', 404);
  }

  assertProjectAccess(project, user);

  task.status = status;
  await task.save();

  await logActivity({
    actor: user._id,
    project: project._id,
    task: task._id,
    action: status === 'COMPLETED' ? 'TASK_COMPLETED' : 'TASK_STATUS_UPDATED',
    description: `Moved "${task.title}" to ${status}`,
  });

  return getTaskById(task._id, user);
};

const deleteTask = async (taskId, user) => {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  const project = await Project.findById(task.project);
  if (!project) {
    throw new AppError('Parent project not found', 404);
  }

  assertProjectManageAccess(project, user);

  await Promise.all([
    Comment.deleteMany({ task: task._id }),
    Task.deleteOne({ _id: task._id }),
  ]);
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
