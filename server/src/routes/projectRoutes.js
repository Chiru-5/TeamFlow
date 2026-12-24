const express = require('express');
const projectController = require('../controllers/projectController');
const { protect, authorize } = require('../middleware/auth');
const { validateBody, validateObjectId } = require('../middleware/validate');
const {
  createProjectSchema,
  updateProjectSchema,
  addMemberSchema,
} = require('../validators/projectValidator');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  authorize('ADMIN', 'MANAGER'),
  validateBody(createProjectSchema),
  projectController.createProject
);
router.get('/', projectController.getProjects);
router.get('/:id', validateObjectId('id'), projectController.getProjectById);
router.patch(
  '/:id',
  validateObjectId('id'),
  authorize('ADMIN', 'MANAGER'),
  validateBody(updateProjectSchema),
  projectController.updateProject
);
router.delete(
  '/:id',
  validateObjectId('id'),
  authorize('ADMIN', 'MANAGER'),
  projectController.deleteProject
);
router.post(
  '/:id/members',
  validateObjectId('id'),
  authorize('ADMIN', 'MANAGER'),
  validateBody(addMemberSchema),
  projectController.addMember
);
router.delete(
  '/:id/members/:userId',
  validateObjectId('id'),
  validateObjectId('userId'),
  authorize('ADMIN', 'MANAGER'),
  projectController.removeMember
);

module.exports = router;
