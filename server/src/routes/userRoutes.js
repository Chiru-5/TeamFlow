const express = require('express');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { validateBody, validateObjectId } = require('../middleware/validate');
const { updateProfileSchema, changePasswordSchema } = require('../validators/userValidator');

const router = express.Router();

router.use(protect);

router.get('/', userController.getUsers);
router.patch('/profile', validateBody(updateProfileSchema), userController.updateProfile);
router.patch('/password', validateBody(changePasswordSchema), userController.changePassword);
router.get('/:id', validateObjectId('id'), userController.getUserById);

module.exports = router;
