const Activity = require('../models/Activity');
const Project = require('../models/Project');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');
const { parsePagination, buildPaginationMeta } = require('../utils/pagination');
const { assertProjectAccess } = require('../services/projectService');
const { getAccessibleProjectFilter } = require('../services/dashboardService');

const getActivityFeed = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 20);
  const filter = {};

  if (req.query.project) {
    const project = await Project.findById(req.query.project);
    if (!project) {
      throw new AppError('Project not found', 404);
    }
    assertProjectAccess(project, req.user);
    filter.project = project._id;
  } else {
    const accessibleIds = await getAccessibleProjectFilter(req.user);
    if (accessibleIds !== null) {
      filter.project = { $in: accessibleIds };
    }
  }

  const [items, total] = await Promise.all([
    Activity.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('actor', 'name email role avatar')
      .populate('project', 'name')
      .populate('task', 'title'),
    Activity.countDocuments(filter),
  ]);

  sendResponse(res, 200, 'Activity feed retrieved', {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  });
});

module.exports = { getActivityFeed };
