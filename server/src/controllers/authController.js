const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');
const { setAuthCookie, clearAuthCookie } = require('../utils/jwt');
const authService = require('../services/authService');

const register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.registerUser(req.body);
  setAuthCookie(res, token);
  sendResponse(res, 201, 'Registration successful', { user });
});

const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.loginUser(req.body);
  setAuthCookie(res, token);
  sendResponse(res, 200, 'Login successful', { user });
});

const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  sendResponse(res, 200, 'Logged out successfully');
});

const getMe = asyncHandler(async (req, res) => {
  sendResponse(res, 200, 'Authenticated user retrieved', { user: req.user });
});

module.exports = { register, login, logout, getMe };
