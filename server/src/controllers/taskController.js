const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');
const taskService = require('../services/taskService');

const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.body, req.user);
  sendResponse(res, 201, 'Task created successfully', { task });
});

const getTasks = asyncHandler(async (req, res) => {
  const result = await taskService.getTasks(req.user, req.query);
  sendResponse(res, 200, 'Tasks retrieved successfully', result);
});

const getTaskById = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id, req.user);
  sendResponse(res, 200, 'Task retrieved successfully', { task });
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.body, req.user);
  sendResponse(res, 200, 'Task updated successfully', { task });
});

const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await taskService.updateTaskStatus(req.params.id, req.body.status, req.user);
  sendResponse(res, 200, 'Task status updated successfully', { task });
});

const deleteTask = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.params.id, req.user);
  sendResponse(res, 200, 'Task deleted successfully');
});

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
