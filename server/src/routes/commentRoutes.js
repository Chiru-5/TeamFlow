const express = require('express');
const commentController = require('../controllers/commentController');
const { protect } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/validate');

const router = express.Router();

router.use(protect);
router.delete('/:id', validateObjectId('id'), commentController.deleteComment);

module.exports = router;
