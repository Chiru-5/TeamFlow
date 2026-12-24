const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');
const commentService = require('../services/commentService');

const addComment = asyncHandler(async (req, res) => {
  const comment = await commentService.addComment(req.params.id, req.body.content, req.user);
  sendResponse(res, 201, 'Comment added successfully', { comment });
});

const getComments = asyncHandler(async (req, res) => {
  const result = await commentService.getComments(req.params.id, req.user, req.query);
  sendResponse(res, 200, 'Comments retrieved successfully', result);
});

const deleteComment = asyncHandler(async (req, res) => {
  await commentService.deleteComment(req.params.id, req.user);
  sendResponse(res, 200, 'Comment deleted successfully');
});

module.exports = { addComment, getComments, deleteComment };
