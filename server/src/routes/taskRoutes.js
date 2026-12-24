const express = require('express');
const taskController = require('../controllers/taskController');
const commentController = require('../controllers/commentController');
const { protect, authorize } = require('../middleware/auth');
const { validateBody, validateObjectId } = require('../middleware/validate');
const {
  createTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
} = require('../validators/taskValidator');
const { createCommentSchema } = require('../validators/commentValidator');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  authorize('ADMIN', 'MANAGER'),
  validateBody(createTaskSchema),
  taskController.createTask
);
router.get('/', taskController.getTasks);
router.get('/:id', validateObjectId('id'), taskController.getTaskById);
router.patch(
  '/:id',
  validateObjectId('id'),
  authorize('ADMIN', 'MANAGER'),
  validateBody(updateTaskSchema),
  taskController.updateTask
);
router.patch(
  '/:id/status',
  validateObjectId('id'),
  validateBody(updateTaskStatusSchema),
  taskController.updateTaskStatus
);
router.delete(
  '/:id',
  validateObjectId('id'),
  authorize('ADMIN', 'MANAGER'),
  taskController.deleteTask
);

router.post(
  '/:id/comments',
  validateObjectId('id'),
  validateBody(createCommentSchema),
  commentController.addComment
);
router.get('/:id/comments', validateObjectId('id'), commentController.getComments);

module.exports = router;
