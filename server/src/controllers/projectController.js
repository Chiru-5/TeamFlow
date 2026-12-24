const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');
const projectService = require('../services/projectService');

const createProject = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(req.body, req.user);
  sendResponse(res, 201, 'Project created successfully', { project });
});

const getProjects = asyncHandler(async (req, res) => {
  const result = await projectService.getProjects(req.user, req.query);
  sendResponse(res, 200, 'Projects retrieved successfully', result);
});

const getProjectById = asyncHandler(async (req, res) => {
  const project = await projectService.getProjectById(req.params.id, req.user);
  sendResponse(res, 200, 'Project retrieved successfully', { project });
});

const updateProject = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(req.params.id, req.body, req.user);
  sendResponse(res, 200, 'Project updated successfully', { project });
});

const deleteProject = asyncHandler(async (req, res) => {
  await projectService.deleteProject(req.params.id, req.user);
  sendResponse(res, 200, 'Project deleted successfully');
});

const addMember = asyncHandler(async (req, res) => {
  const project = await projectService.addMember(req.params.id, req.body.userId, req.user);
  sendResponse(res, 200, 'Member added successfully', { project });
});

const removeMember = asyncHandler(async (req, res) => {
  const project = await projectService.removeMember(
    req.params.id,
    req.params.userId,
    req.user
  );
  sendResponse(res, 200, 'Member removed successfully', { project });
});

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
};
