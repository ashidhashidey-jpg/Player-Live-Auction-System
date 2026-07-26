const express = require('express');
const router = express.Router();

const { exportPlayersReport, exportTeamsReport, exportAuctionReport } = require('../controllers/reportController');
const protect = require('../middleware/auth');
const authorize = require('../middleware/role');

router.use(protect, authorize('manager', 'admin'));

router.get('/players', exportPlayersReport);
router.get('/teams', exportTeamsReport);
router.get('/auctions/:id', exportAuctionReport);

module.exports = router;
