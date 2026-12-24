const express = require('express');
const { getActivityFeed } = require('../controllers/activityController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', getActivityFeed);

module.exports = router;
