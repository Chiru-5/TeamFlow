const User = require('../models/User');
const Project = require('../models/Project');
const AppError = require('../utils/AppError');
const { parsePagination, buildPaginationMeta } = require('../utils/pagination');

const getUsers = async (query) => {
  const { page, limit, skip } = parsePagination(query, 20);
  const filter = { isActive: true };

  if (query.role && ['ADMIN', 'MANAGER', 'MEMBER'].includes(query.role)) {
    filter.role = query.role;
  }

  if (query.search) {
    const regex = new RegExp(query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  const userIds = users.map((u) => u._id);
  const projects = await Project.find({
    $or: [{ owner: { $in: userIds } }, { members: { $in: userIds } }],
  }).select('name status owner members');

  const items = users.map((u) => {
    const uid = u._id.toString();
    const assignedProjects = projects
      .filter(
        (p) =>
          p.owner.toString() === uid || p.members.some((m) => m.toString() === uid)
      )
      .map((p) => ({ _id: p._id, name: p.name, status: p.status }));
    return {
      ...u.toJSON(),
      projects: assignedProjects,
    };
  });

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

const getUserById = async (userId) => {
  const user = await User.findById(userId);
  if (!user || !user.isActive) {
    throw new AppError('User not found', 404);
  }

  const projects = await Project.find({
    $or: [{ owner: user._id }, { members: user._id }],
  }).select('name status');

  return {
    ...user.toJSON(),
    projects,
  };
};

const updateProfile = async (userId, { name, avatar }) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  user.name = name;
  if (avatar !== undefined) {
    user.avatar = avatar;
  }
  await user.save();

  return user;
};

const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError('Current password is incorrect', 400);
  }

  user.password = newPassword;
  await user.save();
};

module.exports = { getUsers, getUserById, updateProfile, changePassword };
