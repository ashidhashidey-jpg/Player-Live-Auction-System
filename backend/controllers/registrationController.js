const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Registration = require('../models/Registration');
const Tournament = require('../models/Tournament');
const Player = require('../models/Player');
const User = require('../models/User');
const { notifyUser } = require('../services/notificationService');
const logAction = require('../utils/audit');

/**
 * @desc    Player requests to join a tournament ("Join Tournament")
 * @route   POST /api/v1/registrations
 * @access  Private (Player)
 */
const joinTournament = asyncHandler(async (req, res) => {
  const { tournament: tournamentId } = req.body;

  const tournament = await Tournament.findOne({ _id: tournamentId, isDeleted: false });
  if (!tournament) throw new ApiError(404, 'Tournament not found.');

  if (!['RegistrationOpen', 'Upcoming'].includes(tournament.status)) {
    throw new ApiError(400, `Registration is not open for this tournament (status: ${tournament.status}).`);
  }

  const profile = await Player.findOne({ user: req.user._id });
  if (!profile) throw new ApiError(404, 'Please complete your player profile before registering.');
  if (!profile.isProfileComplete) {
    throw new ApiError(400, 'Your player profile is incomplete. Please fill in role, age, and base price.');
  }

  const existing = await Registration.findOne({ player: profile._id, tournament: tournament._id });
  if (existing) throw new ApiError(409, 'You have already requested to join this tournament.');

  const registration = await Registration.create({
    player: profile._id,
    tournament: tournament._id,
    status: 'Pending',
  });

  res.status(201).json(new ApiResponse(201, registration, 'Registration request submitted. Awaiting approval.'));
});

/**
 * @desc    Get all pending/approved/rejected registrations for a tournament (manager review queue)
 * @route   GET /api/v1/registrations?tournament=<id>&status=Pending
 * @access  Private (Manager)
 */
const getRegistrations = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.tournament) filter.tournament = req.query.tournament;
  if (req.query.status) filter.status = req.query.status;

  const registrations = await Registration.find(filter)
    .populate({ path: 'player', populate: { path: 'user', select: 'name email phone' } })
    .populate('tournament', 'name status')
    .sort({ createdAt: -1 });

  res.status(200).json(new ApiResponse(200, registrations, 'Registrations fetched successfully.'));
});

/**
 * @desc    Get the logged-in player's own registrations
 * @route   GET /api/v1/registrations/me
 * @access  Private (Player)
 */
const getMyRegistrations = asyncHandler(async (req, res) => {
  const profile = await Player.findOne({ user: req.user._id });
  if (!profile) throw new ApiError(404, 'Player profile not found.');

  const registrations = await Registration.find({ player: profile._id })
    .populate('tournament', 'name status startDate endDate venue')
    .sort({ createdAt: -1 });

  res.status(200).json(new ApiResponse(200, registrations, 'Your registrations fetched successfully.'));
});

/**
 * @desc    Approve a pending registration
 * @route   PUT /api/v1/registrations/:id/approve
 * @access  Private (Manager)
 */
const approveRegistration = asyncHandler(async (req, res) => {
  const registration = await Registration.findById(req.params.id).populate({
    path: 'player',
    populate: { path: 'user' },
  });
  if (!registration) throw new ApiError(404, 'Registration not found.');
  if (registration.status !== 'Pending') {
    throw new ApiError(400, `Registration has already been ${registration.status.toLowerCase()}.`);
  }

  registration.status = 'Approved';
  registration.reviewedBy = req.user._id;
  registration.reviewedAt = new Date();
  await registration.save();

  await logAction({
    actor: req.user._id,
    action: 'APPROVE_REGISTRATION',
    entityType: 'Registration',
    entityId: registration._id,
    ipAddress: req.ip,
  });

  await notifyUser({
    recipientId: registration.player.user._id,
    title: 'Tournament Registration Approved',
    message: `Your registration has been approved. You are now eligible for the live auction.`,
    type: 'RegistrationApproved',
    relatedEntity: registration._id,
    email: registration.player.user.email,
  });

  res.status(200).json(new ApiResponse(200, registration, 'Registration approved successfully.'));
});

/**
 * @desc    Reject a pending registration
 * @route   PUT /api/v1/registrations/:id/reject
 * @access  Private (Manager)
 */
const rejectRegistration = asyncHandler(async (req, res) => {
  const { reason } = req.body;

  const registration = await Registration.findById(req.params.id).populate({
    path: 'player',
    populate: { path: 'user' },
  });
  if (!registration) throw new ApiError(404, 'Registration not found.');
  if (registration.status !== 'Pending') {
    throw new ApiError(400, `Registration has already been ${registration.status.toLowerCase()}.`);
  }

  registration.status = 'Rejected';
  registration.reviewedBy = req.user._id;
  registration.reviewedAt = new Date();
  registration.rejectionReason = reason;
  await registration.save();

  await logAction({
    actor: req.user._id,
    action: 'REJECT_REGISTRATION',
    entityType: 'Registration',
    entityId: registration._id,
    details: { reason },
    ipAddress: req.ip,
  });

  await notifyUser({
    recipientId: registration.player.user._id,
    title: 'Tournament Registration Rejected',
    message: reason ? `Your registration was rejected. Reason: ${reason}` : 'Your registration was rejected.',
    type: 'RegistrationRejected',
    relatedEntity: registration._id,
    email: registration.player.user.email,
  });

  res.status(200).json(new ApiResponse(200, registration, 'Registration rejected.'));
});

module.exports = {
  joinTournament,
  getRegistrations,
  getMyRegistrations,
  approveRegistration,
  rejectRegistration,
};
