const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Tournament = require('../models/Tournament');
const Team = require('../models/Team');
const Registration = require('../models/Registration');
const { deleteCloudinaryAsset } = require('../config/multer');
const logAction = require('../utils/audit');

/**
 * @desc    Create a new tournament
 * @route   POST /api/v1/tournaments
 * @access  Private (Manager)
 */
const createTournament = asyncHandler(async (req, res) => {
  const { name, description, venue, startDate, endDate, registrationDeadline } = req.body;

  const existing = await Tournament.findOne({ name });
  if (existing) throw new ApiError(409, 'A tournament with this name already exists.');

  const logo = req.file ? req.file.path : null;

  const tournament = await Tournament.create({
    name,
    description,
    venue,
    startDate,
    endDate,
    registrationDeadline,
    logo,
    createdBy: req.user._id,
    status: 'RegistrationOpen',
  });

  await logAction({
    actor: req.user._id,
    action: 'CREATE_TOURNAMENT',
    entityType: 'Tournament',
    entityId: tournament._id,
    details: { name: tournament.name },
    ipAddress: req.ip,
  });

  res.status(201).json(new ApiResponse(201, tournament, 'Tournament created successfully.'));
});

/**
 * @desc    Get all tournaments (with optional status filter)
 * @route   GET /api/v1/tournaments
 * @access  Public
 */
const getAllTournaments = asyncHandler(async (req, res) => {
  const filter = { isDeleted: false };
  if (req.query.status) filter.status = req.query.status;

  const tournaments = await Tournament.find(filter).sort({ createdAt: -1 }).populate('teams', 'name logo');
  res.status(200).json(new ApiResponse(200, tournaments, 'Tournaments fetched successfully.'));
});

/**
 * @desc    Get a single tournament by id
 * @route   GET /api/v1/tournaments/:id
 * @access  Public
 */
const getTournamentById = asyncHandler(async (req, res) => {
  const tournament = await Tournament.findOne({ _id: req.params.id, isDeleted: false }).populate(
    'teams',
    'name logo budget remainingBudget'
  );
  if (!tournament) throw new ApiError(404, 'Tournament not found.');
  res.status(200).json(new ApiResponse(200, tournament, 'Tournament fetched successfully.'));
});

/**
 * @desc    Update a tournament
 * @route   PUT /api/v1/tournaments/:id
 * @access  Private (Manager who created it)
 */
const updateTournament = asyncHandler(async (req, res) => {
  const tournament = await Tournament.findOne({ _id: req.params.id, isDeleted: false });
  if (!tournament) throw new ApiError(404, 'Tournament not found.');

  const allowedFields = ['name', 'description', 'venue', 'startDate', 'endDate', 'registrationDeadline', 'status'];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) tournament[field] = req.body[field];
  });

  if (req.file) {
    const oldLogo = tournament.logo;
    tournament.logo = req.file.path;
    if (oldLogo) await deleteCloudinaryAsset(oldLogo);
  }

  await tournament.save();

  await logAction({
    actor: req.user._id,
    action: 'UPDATE_TOURNAMENT',
    entityType: 'Tournament',
    entityId: tournament._id,
    details: req.body,
    ipAddress: req.ip,
  });

  res.status(200).json(new ApiResponse(200, tournament, 'Tournament updated successfully.'));
});

/**
 * @desc    Soft-delete a tournament
 * @route   DELETE /api/v1/tournaments/:id
 * @access  Private (Manager who created it / Admin)
 */
const deleteTournament = asyncHandler(async (req, res) => {
  const tournament = await Tournament.findOne({ _id: req.params.id, isDeleted: false });
  if (!tournament) throw new ApiError(404, 'Tournament not found.');

  tournament.isDeleted = true;
  await tournament.save();

  await logAction({
    actor: req.user._id,
    action: 'DELETE_TOURNAMENT',
    entityType: 'Tournament',
    entityId: tournament._id,
    details: { name: tournament.name },
    ipAddress: req.ip,
  });

  res.status(200).json(new ApiResponse(200, null, 'Tournament deleted successfully.'));
});

/**
 * @desc    Get summary stats for a tournament (teams, players, registrations)
 * @route   GET /api/v1/tournaments/:id/summary
 * @access  Private (Manager/Admin)
 */
const getTournamentSummary = asyncHandler(async (req, res) => {
  const tournament = await Tournament.findOne({ _id: req.params.id, isDeleted: false });
  if (!tournament) throw new ApiError(404, 'Tournament not found.');

  const [teamCount, totalRegistrations, pendingRegistrations, approvedRegistrations] = await Promise.all([
    Team.countDocuments({ tournament: tournament._id, isDeleted: false }),
    Registration.countDocuments({ tournament: tournament._id }),
    Registration.countDocuments({ tournament: tournament._id, status: 'Pending' }),
    Registration.countDocuments({ tournament: tournament._id, status: 'Approved' }),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      { tournament, teamCount, totalRegistrations, pendingRegistrations, approvedRegistrations },
      'Tournament summary fetched.'
    )
  );
});

module.exports = {
  createTournament,
  getAllTournaments,
  getTournamentById,
  updateTournament,
  deleteTournament,
  getTournamentSummary,
};
