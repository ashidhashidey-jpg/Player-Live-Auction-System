const express = require('express');
const router = express.Router();

const {
  createAuction,
  startAuction,
  getAuctionById,
  getAllAuctions,
  sellPlayer,
  endAuction,
  pauseAuction,
  resumeAuction,
  getAuctionResults,
  getLeaderboard,
  restartTimer,
} = require('../controllers/auctionController');

const { placeBid, getBidHistory } = require('../controllers/bidController');

const protect = require('../middleware/auth');
const authorize = require('../middleware/role');
const validate = require('../middleware/validate');
const { createAuctionRules, placeBidRules } = require('../validations/auctionValidation');

// Public
router.get('/', getAllAuctions);
router.get('/:id', getAuctionById);
router.get('/:id/results', getAuctionResults);
router.get('/:id/bids', getBidHistory);
router.get('/:id/leaderboard', getLeaderboard);

// Manager only
router.post('/', protect, authorize('manager', 'admin'), createAuctionRules, validate, createAuction);
router.put('/:id/start', protect, authorize('manager', 'admin'), startAuction);
router.put('/:id/pause', protect, authorize('manager', 'admin'), pauseAuction);
router.put('/:id/resume', protect, authorize('manager', 'admin'), resumeAuction);
router.put('/:id/restart-timer', protect, authorize('manager', 'admin'), restartTimer);
router.put('/:id/sell', protect, authorize('manager', 'admin'), sellPlayer);
router.put('/:id/end', protect, authorize('manager', 'admin'), endAuction);

router.post('/:id/bids', protect, authorize('manager', 'admin'), placeBidRules, validate, placeBid);

module.exports = router;
