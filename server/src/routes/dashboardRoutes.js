const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/overview', dashboardController.getOverview);
router.get('/task-statistics', dashboardController.getTaskStatistics);
router.get('/recent-activity', dashboardController.getRecentActivity);
router.get('/upcoming-deadlines', dashboardController.getUpcomingDeadlines);

module.exports = router;
