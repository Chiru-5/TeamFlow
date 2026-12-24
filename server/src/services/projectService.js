const Project = require('../models/Project');
const Task = require('../models/Task');
const Comment = require('../models/Comment');
const Activity = require('../models/Activity');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { parsePagination, buildPaginationMeta } = require('../utils/pagination');
const { logActivity } = require('./activityService');

const isProjectMember = (project, userId) => {
  const uid = userId.toString();
  const ownerId = (project.owner?._id || project.owner).toString();
  if (ownerId === uid) return true;
  return project.members.some((m) => (m._id || m).toString() === uid);
};

const assertProjectAccess = (project, user) => {
  if (user.role === 'ADMIN') return;
  if (!isProjectMember(project, user._id)) {
    throw new AppError('You do not have access to this project', 403);
  }
};

const assertProjectManageAccess = (project, user) => {
  if (user.role === 'ADMIN') return;
  const ownerId = (project.owner?._id || project.owner).toString();
  if (ownerId !== user._id.toString()) {
    throw new AppError('Only the project owner or an admin can manage this project', 403);
  }
};

const attachTaskProgress = async (projects) => {
  if (projects.length === 0) return [];
  const projectIds = projects.map((p) => p._id);

  const stats = await Task.aggregate([
    { $match: { project: { $in: projectIds } } },
    {
      $group: {
        _id: '$project',
        totalTasks: { $sum: 1 },
        completedTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'COMPLETED'] }, 1, 0] },
        },
      },
    },
  ]);

  const statsMap = Object.fromEntries(stats.map((s) => [s._id.toString(), s]));

  return projects.map((p) => {
    const obj = p.toJSON ? p.toJSON() : p;
    const s = statsMap[obj._id.toString()] || { totalTasks: 0, completedTasks: 0 };
    const progress =
      s.totalTasks > 0 ? Math.round((s.completedTasks / s.totalTasks) * 100) : 0;
    return {
      ...obj,
      totalTasks: s.totalTasks,
      completedTasks: s.completedTasks,
      progress,
    };
  });
};

const createProject = async (payload, user) => {
  const project = await Project.create({
    name: payload.name,
    description: payload.description || '',
    status: payload.status || 'ACTIVE',
    startDate: payload.startDate,
    deadline: payload.deadline,
    owner: user._id,
    members: [user._id],
  });

  await logActivity({
    actor: user._id,
    project: project._id,
    action: 'PROJECT_CREATED',
    description: `Created project "${project.name}"`,
  });

  return getProjectById(project._id, user);
};

const getProjects = async (user, query) => {
  const { page, limit, skip } = parsePagination(query, 12);
  const filter = {};

  if (user.role !== 'ADMIN') {
    filter.$or = [{ owner: user._id }, { members: user._id }];
  }

  if (query.status && ['ACTIVE', 'COMPLETED', 'ARCHIVED'].includes(query.status)) {
    filter.status = query.status;
  }

  if (query.search) {
    const regex = new RegExp(query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.name = regex;
  }

  const [projects, total] = await Promise.all([
    Project.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('owner', 'name email role avatar')
      .populate('members', 'name email role avatar'),
    Project.countDocuments(filter),
  ]);

  const items = await attachTaskProgress(projects);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

const getProjectById = async (projectId, user) => {
  const project = await Project.findById(projectId)
    .populate('owner', 'name email role avatar')
    .populate('members', 'name email role avatar');

  if (!project) {
    throw new AppError('Project not found', 404);
  }

  assertProjectAccess(project, user);
  const [enriched] = await attachTaskProgress([project]);
  return enriched;
};

const updateProject = async (projectId, payload, user) => {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  assertProjectManageAccess(project, user);

  const allowedFields = ['name', 'description', 'status', 'startDate', 'deadline'];
  for (const field of allowedFields) {
    if (payload[field] !== undefined) {
      project[field] = payload[field];
    }
  }

  await project.save();

  await logActivity({
    actor: user._id,
    project: project._id,
    action: 'PROJECT_UPDATED',
    description: `Updated project "${project.name}"`,
  });

  return getProjectById(project._id, user);
};

const deleteProject = async (projectId, user) => {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  assertProjectManageAccess(project, user);

  const tasks = await Task.find({ project: project._id }).select('_id');
  const taskIds = tasks.map((t) => t._id);

  await Promise.all([
    Comment.deleteMany({ task: { $in: taskIds } }),
    Task.deleteMany({ project: project._id }),
    Activity.deleteMany({ project: project._id }),
    Project.deleteOne({ _id: project._id }),
  ]);
};

const addMember = async (projectId, targetUserId, user) => {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  assertProjectManageAccess(project, user);

  const targetUser = await User.findById(targetUserId);
  if (!targetUser || !targetUser.isActive) {
    throw new AppError('Target user not found or inactive', 404);
  }

  if (isProjectMember(project, targetUser._id)) {
    throw new AppError('User is already a member of this project', 409);
  }

  project.members.push(targetUser._id);
  await project.save();

  await logActivity({
    actor: user._id,
    project: project._id,
    action: 'MEMBER_ADDED',
    description: `Added ${targetUser.name} to project "${project.name}"`,
  });

  return getProjectById(project._id, user);
};

const removeMember = async (projectId, targetUserId, user) => {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  assertProjectManageAccess(project, user);

  if (project.owner.toString() === targetUserId.toString()) {
    throw new AppError('Cannot remove the project owner', 400);
  }

  const targetUser = await User.findById(targetUserId);
  const beforeLen = project.members.length;
  project.members = project.members.filter((m) => m.toString() !== targetUserId.toString());

  if (project.members.length === beforeLen) {
    throw new AppError('User is not a member of this project', 404);
  }

  await project.save();
  await Task.updateMany(
    { project: project._id, assignedTo: targetUserId },
    { $set: { assignedTo: null } }
  );

  await logActivity({
    actor: user._id,
    project: project._id,
    action: 'MEMBER_REMOVED',
    description: `Removed ${targetUser?.name || 'member'} from project "${project.name}"`,
  });

  return getProjectById(project._id, user);
};

module.exports = {
  isProjectMember,
  assertProjectAccess,
  assertProjectManageAccess,
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
};
