const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Bid = require('../models/Bid');
const Auction = require('../models/Auction');
const Team = require('../models/Team');
const auctionService = require('../services/auctionService');
const { resetAuctionTimer } = require('../sockets/auctionTimer');
const { notifyUser } = require('../services/notificationService');

/**
 * @desc    Place a bid on the currently active player in a live auction
 * @route   POST /api/v1/auctions/:id/bids
 * @access  Private (Manager)
 */
const placeBid = asyncHandler(async (req, res) => {
  const { team, amount } = req.body;

  // Capture who was the highest bidder *before* this bid, so we can notify
  // them that they've been outbid.
  const previousHighestTeamId = (await Auction.findById(req.params.id))?.currentHighestTeam;

  const result = await auctionService.placeBid({
    auctionId: req.params.id,
    teamId: team,
    amount,
    placedBy: req.user._id,
  });

  const io = req.app.get('io');
  if (io) {
    io.to(`auction:${req.params.id}`).emit('newBid', {
      auctionId: req.params.id,
      teamId: result.team._id,
      teamName: result.team.name,
      amount: result.bid.amount,
      registrationId: result.registration._id,
      placedAt: result.bid.createdAt,
    });
    io.to(`auction:${req.params.id}`).emit('highestBid', {
      auctionId: req.params.id,
      teamId: result.team._id,
      teamName: result.team.name,
      amount: result.bid.amount,
    });

    // Auto reset the countdown timer — "auto reset after every valid bid"
    resetAuctionTimer(io, req.params.id, result.auction.bidTimerSeconds);
  }

  if (previousHighestTeamId && String(previousHighestTeamId) !== String(result.team._id)) {
    const outbidTeam = await Team.findById(previousHighestTeamId);
    if (outbidTeam) {
      await notifyUser({
        recipientId: outbidTeam.createdBy,
        title: 'You have been outbid',
        message: `${result.team.name} placed a higher bid of ${result.bid.amount}.`,
        type: 'BidPlaced',
        relatedEntity: result.registration._id,
      });
    }
  }

  res.status(201).json(new ApiResponse(201, result.bid, 'Bid placed successfully.'));
});

/**
 * @desc    Get the full bid history for an auction (optionally filtered by player/registration)
 * @route   GET /api/v1/auctions/:id/bids?registration=<id>
 * @access  Public
 */
const getBidHistory = asyncHandler(async (req, res) => {
  const filter = { auction: req.params.id };
  if (req.query.registration) filter.registration = req.query.registration;

  const bids = await Bid.find(filter)
    .populate('team', 'name logo')
    .populate('placedBy', 'name')
    .populate({ path: 'registration', populate: { path: 'player', populate: { path: 'user', select: 'name' } } })
    .sort({ createdAt: -1 });

  res.status(200).json(new ApiResponse(200, bids, 'Bid history fetched successfully.'));
});

/**
 * @desc    Get bid history for a specific team across an auction (spending trail)
 * @route   GET /api/v1/teams/:teamId/bids
 * @access  Private (Manager)
 */
const getBidsByTeam = asyncHandler(async (req, res) => {
  const bids = await Bid.find({ team: req.params.teamId })
    .populate('auction', 'tournament status')
    .sort({ createdAt: -1 });

  res.status(200).json(new ApiResponse(200, bids, 'Team bid history fetched successfully.'));
});

module.exports = { placeBid, getBidHistory, getBidsByTeam };
