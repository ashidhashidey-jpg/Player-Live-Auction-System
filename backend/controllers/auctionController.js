const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Auction = require('../models/Auction');
const Tournament = require('../models/Tournament');
const Registration = require('../models/Registration');
const Team = require('../models/Team');
const auctionService = require('../services/auctionService');
const { notifyUser } = require('../services/notificationService');
const logAction = require('../utils/audit');
const {
  startAuctionTimer,
  clearAuctionTimer,
  pauseAuctionTimer,
  resumeAuctionTimer,
} = require('../sockets/auctionTimer');

/**
 * @desc    Create a new auction for a tournament (status = Pending)
 * @route   POST /api/v1/auctions
 * @access  Private (Manager)
 */
const createAuction = asyncHandler(async (req, res) => {
  const { tournament: tournamentId, name, bidTimerSeconds } = req.body;

  const tournament = await Tournament.findOne({ _id: tournamentId, isDeleted: false });
  if (!tournament) throw new ApiError(404, 'Tournament not found.');

  const existingLive = await Auction.findOne({ tournament: tournamentId, status: { $in: ['Pending', 'Live', 'Paused'] } });
  if (existingLive) throw new ApiError(409, 'An active or pending auction already exists for this tournament.');

  const approvedRegistrations = await Registration.find({ tournament: tournamentId, status: 'Approved' });
  if (approvedRegistrations.length === 0) {
    throw new ApiError(400, 'No approved players available. Approve player registrations before creating an auction.');
  }

  const auction = await Auction.create({
    tournament: tournamentId,
    name: name || `${tournament.name} Auction`,
    bidTimerSeconds: bidTimerSeconds || 30,
    playerQueue: approvedRegistrations.map((r) => r._id),
    createdBy: req.user._id,
    status: 'Pending',
  });

  await logAction({
    actor: req.user._id,
    action: 'CREATE_AUCTION',
    entityType: 'Auction',
    entityId: auction._id,
    details: { tournament: tournamentId, playerCount: approvedRegistrations.length },
    ipAddress: req.ip,
  });

  res.status(201).json(new ApiResponse(201, auction, 'Auction created successfully. Ready to start.'));
});

/**
 * @desc    Start an auction (Pending -> Live), loads the first player
 * @route   PUT /api/v1/auctions/:id/start
 * @access  Private (Manager)
 */
const startAuction = asyncHandler(async (req, res) => {
  const auction = await Auction.findById(req.params.id);
  if (!auction) throw new ApiError(404, 'Auction not found.');
  if (auction.status !== 'Pending') throw new ApiError(400, `Auction cannot be started from status '${auction.status}'.`);

  auction.status = 'Live';
  auction.startedAt = new Date();
  await auction.save();

  const updated = await auctionService.loadNextPlayer(auction._id);

  const populated = await Auction.findById(updated._id).populate({
    path: 'currentPlayer',
    populate: { path: 'player', populate: { path: 'user', select: 'name' } },
  });

  const io = req.app.get('io');
  if (io) {
    io.to(`auction:${auction._id}`).emit('auctionStarted', populated);
    if (populated.currentPlayer) {
      io.to(`auction:${auction._id}`).emit('playerAnnounced', {
        auctionId: String(auction._id),
        currentPlayer: populated.currentPlayer,
      });
      startAuctionTimer(io, auction._id, populated.bidTimerSeconds);
    }
  }

  await logAction({
    actor: req.user._id,
    action: 'START_AUCTION',
    entityType: 'Auction',
    entityId: auction._id,
    ipAddress: req.ip,
  });

  // Notify every manager with a team in this tournament that the auction has begun
  const teams = await Team.find({ tournament: auction.tournament, isDeleted: false }).distinct('createdBy');
  await Promise.all(
    teams.map((managerId) =>
      notifyUser({
        recipientId: managerId,
        title: 'Auction Started',
        message: `The auction "${auction.name}" has started.`,
        type: 'AuctionStarted',
        relatedEntity: auction._id,
      })
    )
  );

  res.status(200).json(new ApiResponse(200, populated, 'Auction started successfully.'));
});

/**
 * @desc    Get full auction state (current player, highest bid, queue counts)
 * @route   GET /api/v1/auctions/:id
 * @access  Public
 */
const getAuctionById = asyncHandler(async (req, res) => {
  const auction = await Auction.findById(req.params.id)
    .populate({
      path: 'currentPlayer',
      populate: { path: 'player', populate: { path: 'user', select: 'name' } },
    })
    .populate('currentHighestTeam', 'name logo remainingBudget')
    .populate('tournament', 'name status');
  if (!auction) throw new ApiError(404, 'Auction not found.');

  res.status(200).json(new ApiResponse(200, auction, 'Auction fetched successfully.'));
});

/**
 * @desc    Get all auctions, optionally filtered by tournament/status
 * @route   GET /api/v1/auctions?tournament=<id>&status=Live
 * @access  Public
 */
const getAllAuctions = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.tournament) filter.tournament = req.query.tournament;
  if (req.query.status) filter.status = req.query.status;

  const auctions = await Auction.find(filter).populate('tournament', 'name status').sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(200, auctions, 'Auctions fetched successfully.'));
});

/**
 * @desc    Finalize the sale of the current player (or mark Unsold if no bids), advance queue
 * @route   PUT /api/v1/auctions/:id/sell
 * @access  Private (Manager)
 */
const sellPlayer = asyncHandler(async (req, res) => {
  clearAuctionTimer(req.params.id);

  const result = await auctionService.sellCurrentPlayer(req.params.id);

  const io = req.app.get('io');
  if (io) {
    io.to(`auction:${req.params.id}`).emit('playerResolved', {
      outcome: result.outcome,
      registration: result.registration._id,
      team: result.team?._id,
      price: result.price,
    });
    io.to(`auction:${req.params.id}`).emit('auctionStateUpdated', result.auction);

    if (result.auction.status === 'Completed') {
      io.to(`auction:${req.params.id}`).emit('auctionCompleted', result.auction);
    } else if (result.auction.currentPlayer) {
      io.to(`auction:${req.params.id}`).emit('playerAnnounced', {
        auctionId: String(req.params.id),
        currentPlayer: result.auction.currentPlayer,
      });
      startAuctionTimer(io, req.params.id, result.auction.bidTimerSeconds);
    }
  }

  if (result.outcome === 'Sold') {
    const registration = await Registration.findById(result.registration._id).populate({
      path: 'player',
      populate: { path: 'user' },
    });
    await notifyUser({
      recipientId: registration.player.user._id,
      title: 'You have been sold!',
      message: `Congratulations! You were sold for ${result.price}.`,
      type: 'PlayerSold',
      relatedEntity: registration._id,
      email: registration.player.user.email,
    });

    // Team Budget Low: warn the manager once remaining budget drops under 15% of the original
    const team = result.team;
    if (team && team.budget > 0 && team.remainingBudget / team.budget <= 0.15) {
      await notifyUser({
        recipientId: team.createdBy,
        title: 'Team Budget Low',
        message: `${team.name}'s remaining budget is down to ${team.remainingBudget} (${Math.round(
          (team.remainingBudget / team.budget) * 100
        )}% of the original purse).`,
        type: 'General',
        relatedEntity: team._id,
      });
    }
  }

  await logAction({
    actor: req.user._id,
    action: 'SELL_PLAYER',
    entityType: 'Auction',
    entityId: req.params.id,
    details: { outcome: result.outcome, registration: result.registration._id, price: result.price },
    ipAddress: req.ip,
  });

  res.status(200).json(new ApiResponse(200, result, `Player marked as ${result.outcome}.`));
});

/**
 * @desc    Manually end an auction early (marks remaining queue as Unsold)
 * @route   PUT /api/v1/auctions/:id/end
 * @access  Private (Manager)
 */
const endAuction = asyncHandler(async (req, res) => {
  const auction = await Auction.findById(req.params.id);
  if (!auction) throw new ApiError(404, 'Auction not found.');
  if (!['Live', 'Paused'].includes(auction.status)) {
    throw new ApiError(400, `Auction cannot be ended from status '${auction.status}'.`);
  }

  // Mark any remaining queued players (and current player, if unsold) as Unsold
  const remaining = [...auction.playerQueue];
  if (auction.currentPlayer) remaining.push(auction.currentPlayer);

  if (remaining.length) {
    await Registration.updateMany(
      { _id: { $in: remaining }, auctionStatus: 'NotAuctioned' },
      { $set: { auctionStatus: 'Unsold' } }
    );
    auction.unsoldPlayers.push(...remaining);
  }

  auction.playerQueue = [];
  auction.currentPlayer = null;
  auction.currentHighestBid = 0;
  auction.currentHighestTeam = null;
  auction.status = 'Completed';
  auction.completedAt = new Date();
  await auction.save();

  clearAuctionTimer(auction._id);

  const io = req.app.get('io');
  if (io) io.to(`auction:${auction._id}`).emit('auctionCompleted', auction);

  await logAction({
    actor: req.user._id,
    action: 'END_AUCTION',
    entityType: 'Auction',
    entityId: auction._id,
    ipAddress: req.ip,
  });

  const teams = await Team.find({ tournament: auction.tournament, isDeleted: false }).distinct('createdBy');
  await Promise.all(
    teams.map((managerId) =>
      notifyUser({
        recipientId: managerId,
        title: 'Auction Ended',
        message: `The auction "${auction.name}" has ended.`,
        type: 'AuctionCompleted',
        relatedEntity: auction._id,
      })
    )
  );

  res.status(200).json(new ApiResponse(200, auction, 'Auction ended successfully.'));
});

/**
 * @desc    Pause a live auction
 * @route   PUT /api/v1/auctions/:id/pause
 * @access  Private (Manager)
 */
const pauseAuction = asyncHandler(async (req, res) => {
  const auction = await Auction.findById(req.params.id);
  if (!auction) throw new ApiError(404, 'Auction not found.');
  if (auction.status !== 'Live') throw new ApiError(400, 'Only a Live auction can be paused.');

  auction.status = 'Paused';
  await auction.save();

  pauseAuctionTimer(auction._id);

  const io = req.app.get('io');
  if (io) io.to(`auction:${auction._id}`).emit('auctionStateUpdated', auction);

  await logAction({
    actor: req.user._id,
    action: 'PAUSE_AUCTION',
    entityType: 'Auction',
    entityId: auction._id,
    ipAddress: req.ip,
  });

  res.status(200).json(new ApiResponse(200, auction, 'Auction paused.'));
});

/**
 * @desc    Resume a paused auction
 * @route   PUT /api/v1/auctions/:id/resume
 * @access  Private (Manager)
 */
const resumeAuction = asyncHandler(async (req, res) => {
  const auction = await Auction.findById(req.params.id);
  if (!auction) throw new ApiError(404, 'Auction not found.');
  if (auction.status !== 'Paused') throw new ApiError(400, 'Only a Paused auction can be resumed.');

  auction.status = 'Live';
  await auction.save();

  const io = req.app.get('io');
  if (io) {
    resumeAuctionTimer(io, auction._id);
    io.to(`auction:${auction._id}`).emit('auctionStateUpdated', auction);
  }

  await logAction({
    actor: req.user._id,
    action: 'RESUME_AUCTION',
    entityType: 'Auction',
    entityId: auction._id,
    ipAddress: req.ip,
  });

  res.status(200).json(new ApiResponse(200, auction, 'Auction resumed.'));
});

/**
 * @desc    Get sold/unsold player results for an auction
 * @route   GET /api/v1/auctions/:id/results
 * @access  Public
 */
const getAuctionResults = asyncHandler(async (req, res) => {
  const auction = await Auction.findById(req.params.id)
    .populate({ path: 'soldPlayers.registration', populate: { path: 'player', populate: { path: 'user', select: 'name' } } })
    .populate('soldPlayers.team', 'name logo')
    .populate({ path: 'unsoldPlayers', populate: { path: 'player', populate: { path: 'user', select: 'name' } } });
  if (!auction) throw new ApiError(404, 'Auction not found.');

  res.status(200).json(
    new ApiResponse(200, { soldPlayers: auction.soldPlayers, unsoldPlayers: auction.unsoldPlayers }, 'Auction results fetched.')
  );
});

/**
 * @desc    Live leaderboard for an auction: per-team standings (spend so
 *          far, squad size, remaining budget), sorted by spend descending.
 * @route   GET /api/v1/auctions/:id/leaderboard
 * @access  Public
 */
const getLeaderboard = asyncHandler(async (req, res) => {
  const auction = await Auction.findById(req.params.id);
  if (!auction) throw new ApiError(404, 'Auction not found.');

  const teams = await Team.find({ tournament: auction.tournament, isDeleted: false });

  const leaderboard = teams
    .map((team) => ({
      teamId: team._id,
      name: team.name,
      logo: team.logo,
      budget: team.budget,
      remainingBudget: team.remainingBudget,
      spent: team.budget - team.remainingBudget,
      squadSize: team.players.length,
      isCurrentHighestBidder: String(auction.currentHighestTeam) === String(team._id),
    }))
    .sort((a, b) => b.spent - a.spent);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        leaderboard,
        currentHighestBid: auction.currentHighestBid,
        currentHighestTeam: auction.currentHighestTeam,
      },
      'Leaderboard fetched successfully.'
    )
  );
});

/**
 * @desc    Restart the countdown timer for the current player back to full
 *          duration without requiring a new bid (e.g. to resolve a dispute)
 * @route   PUT /api/v1/auctions/:id/restart-timer
 * @access  Private (Manager)
 */
const restartTimer = asyncHandler(async (req, res) => {
  const auction = await Auction.findById(req.params.id);
  if (!auction) throw new ApiError(404, 'Auction not found.');
  if (auction.status !== 'Live') throw new ApiError(400, 'Timer can only be restarted while the auction is Live.');
  if (!auction.currentPlayer) throw new ApiError(400, 'No player is currently up for auction.');

  const io = req.app.get('io');
  if (io) {
    startAuctionTimer(io, auction._id, auction.bidTimerSeconds);
    io.to(`auction:${auction._id}`).emit('timerRestarted', {
      auctionId: String(auction._id),
      remainingSeconds: auction.bidTimerSeconds,
    });
  }

  await logAction({
    actor: req.user._id,
    action: 'RESTART_TIMER',
    entityType: 'Auction',
    entityId: auction._id,
    ipAddress: req.ip,
  });

  res.status(200).json(new ApiResponse(200, { remainingSeconds: auction.bidTimerSeconds }, 'Timer restarted.'));
});

module.exports = {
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
};
