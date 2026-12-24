const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');
const userService = require('../services/userService');

const getUsers = asyncHandler(async (req, res) => {
  const result = await userService.getUsers(req.query);
  sendResponse(res, 200, 'Users retrieved successfully', result);
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  sendResponse(res, 200, 'User retrieved successfully', { user });
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user._id, req.body);
  sendResponse(res, 200, 'Profile updated successfully', { user });
});

const changePassword = asyncHandler(async (req, res) => {
  await userService.changePassword(req.user._id, req.body);
  sendResponse(res, 200, 'Password changed successfully');
});

module.exports = { getUsers, getUserById, updateProfile, changePassword };
