const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const User = require('../models/User');
const Player = require('../models/Player');
const Team = require('../models/Team');
const Tournament = require('../models/Tournament');
const Auction = require('../models/Auction');
const Registration = require('../models/Registration');

/**
 * @desc    Administrator dashboard statistics
 * @route   GET /api/v1/dashboard/admin
 * @access  Private (Admin)
 */
const getAdminDashboard = asyncHandler(async (req, res) => {
  const [
    totalPlayers,
    totalTeams,
    totalManagers,
    totalTournaments,
    totalAuctions,
    completedAuctions,
    runningAuctions,
    pendingRegistrations,
  ] = await Promise.all([
    Player.countDocuments(),
    Team.countDocuments({ isDeleted: false }),
    User.countDocuments({ role: 'manager' }),
    Tournament.countDocuments({ isDeleted: false }),
    Auction.countDocuments(),
    Auction.countDocuments({ status: 'Completed' }),
    Auction.countDocuments({ status: 'Live' }),
    Registration.countDocuments({ status: 'Pending' }),
  ]);

  // Revenue = sum of all sold prices across all auctions
  const revenueAgg = await Auction.aggregate([
    { $unwind: { path: '$soldPlayers', preserveNullAndEmptyArrays: false } },
    { $group: { _id: null, revenue: { $sum: '$soldPlayers.price' }, soldCount: { $sum: 1 } } },
  ]);
  const revenue = revenueAgg[0]?.revenue || 0;
  const soldPlayers = revenueAgg[0]?.soldCount || 0;

  // Player statistics by role (for charting)
  const playerStatsByRole = await Player.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]);

  // Team statistics: total budget vs spent
  const teamStats = await Team.aggregate([
    { $match: { isDeleted: false } },
    { $group: { _id: null, totalBudget: { $sum: '$budget' }, totalRemaining: { $sum: '$remainingBudget' } } },
  ]);

  // Monthly revenue trend (last 6 months, sold player prices)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const monthlyRevenue = await Auction.aggregate([
    { $unwind: { path: '$soldPlayers', preserveNullAndEmptyArrays: false } },
    { $match: { 'soldPlayers.soldAt': { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { year: { $year: '$soldPlayers.soldAt' }, month: { $month: '$soldPlayers.soldAt' } },
        revenue: { $sum: '$soldPlayers.price' },
        playersSold: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // Daily auction activity (auctions started in the last 14 days)
  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
  fourteenDaysAgo.setHours(0, 0, 0, 0);

  const dailyAuctions = await Auction.aggregate([
    { $match: { startedAt: { $gte: fourteenDaysAgo } } },
    {
      $group: {
        _id: { year: { $year: '$startedAt' }, month: { $month: '$startedAt' }, day: { $dayOfMonth: '$startedAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
  ]);

  // Top 5 highest-valued (sold) players across all auctions
  const topPlayers = await Auction.aggregate([
    { $unwind: { path: '$soldPlayers', preserveNullAndEmptyArrays: false } },
    { $sort: { 'soldPlayers.price': -1 } },
    { $limit: 5 },
    {
      $lookup: {
        from: 'registrations',
        localField: 'soldPlayers.registration',
        foreignField: '_id',
        as: 'registration',
      },
    },
    { $unwind: '$registration' },
    {
      $lookup: { from: 'players', localField: 'registration.player', foreignField: '_id', as: 'player' },
    },
    { $unwind: '$player' },
    { $lookup: { from: 'users', localField: 'player.user', foreignField: '_id', as: 'user' } },
    { $unwind: '$user' },
    {
      $lookup: { from: 'teams', localField: 'soldPlayers.team', foreignField: '_id', as: 'team' },
    },
    { $unwind: { path: '$team', preserveNullAndEmptyArrays: true } },
    {
      $project: {
        _id: 0,
        name: '$user.name',
        role: '$player.role',
        price: '$soldPlayers.price',
        team: '$team.name',
      },
    },
  ]);

  // Top 5 teams by total spend
  const topTeams = await Team.aggregate([
    { $match: { isDeleted: false } },
    { $addFields: { spent: { $subtract: ['$budget', '$remainingBudget'] } } },
    { $sort: { spent: -1 } },
    { $limit: 5 },
    { $project: { _id: 0, name: 1, spent: 1, budget: 1, squadSize: { $size: '$players' } } },
  ]);

  // Managers who have logged in within the last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const activeManagers = await User.countDocuments({
    role: 'manager',
    isActive: true,
    lastLogin: { $gte: thirtyDaysAgo },
  });

  res.status(200).json(
    new ApiResponse(
      200,
      {
        totalPlayers,
        totalTeams,
        totalManagers,
        totalTournaments,
        totalAuctions,
        completedAuctions,
        runningAuctions,
        pendingRegistrations,
        revenue,
        soldPlayers,
        playerStatsByRole,
        teamStats: teamStats[0] || { totalBudget: 0, totalRemaining: 0 },
        monthlyRevenue,
        dailyAuctions,
        topPlayers,
        topTeams,
        activeManagers,
      },
      'Admin dashboard statistics fetched successfully.'
    )
  );
});

/**
 * @desc    Auction Manager dashboard statistics
 * @route   GET /api/v1/dashboard/manager
 * @access  Private (Manager)
 */
const getManagerDashboard = asyncHandler(async (req, res) => {
  const managerId = req.user._id;

  const tournaments = await Tournament.find({ createdBy: managerId, isDeleted: false });
  const tournamentIds = tournaments.map((t) => t._id);

  const [activeTournament, upcomingCount, completedCount, approvedPlayers, pendingRequests, availableTeams, auctions] =
    await Promise.all([
      Tournament.findOne({ createdBy: managerId, status: 'AuctionInProgress', isDeleted: false }),
      Tournament.countDocuments({ createdBy: managerId, status: { $in: ['Upcoming', 'RegistrationOpen'] }, isDeleted: false }),
      Tournament.countDocuments({ createdBy: managerId, status: 'Completed', isDeleted: false }),
      Registration.countDocuments({ tournament: { $in: tournamentIds }, status: 'Approved' }),
      Registration.countDocuments({ tournament: { $in: tournamentIds }, status: 'Pending' }),
      Team.countDocuments({ tournament: { $in: tournamentIds }, isDeleted: false }),
      Auction.find({ tournament: { $in: tournamentIds } }).populate('tournament', 'name'),
    ]);

  const budgetSummary = await Team.aggregate([
    { $match: { tournament: { $in: tournamentIds }, isDeleted: false } },
    { $group: { _id: null, totalBudget: { $sum: '$budget' }, totalRemaining: { $sum: '$remainingBudget' } } },
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        activeTournament,
        upcomingTournaments: upcomingCount,
        completedTournaments: completedCount,
        approvedPlayers,
        pendingRequests,
        availableTeams,
        auctions,
        budgetSummary: budgetSummary[0] || { totalBudget: 0, totalRemaining: 0 },
      },
      'Manager dashboard statistics fetched successfully.'
    )
  );
});

/**
 * @desc    Player dashboard statistics
 * @route   GET /api/v1/dashboard/player
 * @access  Private (Player)
 */
const getPlayerDashboard = asyncHandler(async (req, res) => {
  const profile = await Player.findOne({ user: req.user._id });

  const registrations = profile
    ? await Registration.find({ player: profile._id })
        .populate('tournament', 'name status startDate endDate')
        .populate('soldTeam', 'name logo')
    : [];

  res.status(200).json(
    new ApiResponse(
      200,
      {
        profile,
        totalRegistrations: registrations.length,
        pending: registrations.filter((r) => r.status === 'Pending').length,
        approved: registrations.filter((r) => r.status === 'Approved').length,
        sold: registrations.filter((r) => r.auctionStatus === 'Sold').length,
        registrations,
      },
      'Player dashboard statistics fetched successfully.'
    )
  );
});

module.exports = { getAdminDashboard, getManagerDashboard, getPlayerDashboard };
