const express = require('express');
const router = express.Router();

const { getAdminDashboard, getManagerDashboard, getPlayerDashboard } = require('../controllers/dashboardController');

const protect = require('../middleware/auth');
const authorize = require('../middleware/role');

router.get('/admin', protect, authorize('admin'), getAdminDashboard);
router.get('/manager', protect, authorize('manager', 'admin'), getManagerDashboard);
router.get('/player', protect, authorize('player'), getPlayerDashboard);

module.exports = router;
