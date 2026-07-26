console.log("INDEX ROUTES LOADED");
const express = require('express');
const router = express.Router();

router.use('/auth', require('./authRoutes'));
router.use('/admin', require('./adminRoutes'));
router.use('/tournaments', require('./tournamentRoutes'));
router.use('/teams', require('./teamRoutes'));
router.use('/players', require('./playerRoutes'));
router.use('/registrations', require('./registrationRoutes'));
router.use('/auctions', require('./auctionRoutes'));
router.use('/dashboard', require('./dashboardRoutes'));
router.use('/notifications', require('./notificationRoutes'));
router.use('/reports', require('./reportRoutes'));

router.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'API is healthy', timestamp: new Date().toISOString() });
});

module.exports = router;
