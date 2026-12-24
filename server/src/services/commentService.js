const Comment = require('../models/Comment');
const Task = require('../models/Task');
const Project = require('../models/Project');
const AppError = require('../utils/AppError');
const { parsePagination, buildPaginationMeta } = require('../utils/pagination');
const { assertProjectAccess } = require('./projectService');
const { logActivity } = require('./activityService');

const addComment = async (taskId, content, user) => {
  const task = await Task.findById(taskId).populate('project', 'name owner members');
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  assertProjectAccess(task.project, user);

  const comment = await Comment.create({
    task: task._id,
    author: user._id,
    content,
  });

  await logActivity({
    actor: user._id,
    project: task.project._id,
    task: task._id,
    action: 'COMMENT_ADDED',
    description: `Commented on "${task.title}"`,
  });

  return comment.populate('author', 'name email role avatar');
};

const getComments = async (taskId, user, query) => {
  const task = await Task.findById(taskId).populate('project', 'owner members');
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  assertProjectAccess(task.project, user);

  const { page, limit, skip } = parsePagination(query, 20);
  const [items, total] = await Promise.all([
    Comment.find({ task: task._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'name email role avatar'),
    Comment.countDocuments({ task: task._id }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

const deleteComment = async (commentId, user) => {
  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new AppError('Comment not found', 404);
  }

  const task = await Task.findById(comment.task);
  const project = task ? await Project.findById(task.project) : null;

  const isAuthor = comment.author.toString() === user._id.toString();
  const isOwner = project && project.owner.toString() === user._id.toString();
  const isAdmin = user.role === 'ADMIN';

  if (!isAuthor && !isOwner && !isAdmin) {
    throw new AppError('You do not have permission to delete this comment', 403);
  }

  await Comment.deleteOne({ _id: comment._id });
};

module.exports = { addComment, getComments, deleteComment };
