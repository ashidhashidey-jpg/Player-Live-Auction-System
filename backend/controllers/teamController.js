const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Team = require('../models/Team');
const Tournament = require('../models/Tournament');
const { deleteCloudinaryAsset } = require('../config/multer');
const logAction = require('../utils/audit');

/**
 * @desc    Create a new team within a tournament
 * @route   POST /api/v1/teams
 * @access  Private (Manager)
 */
const createTeam = asyncHandler(async (req, res) => {
  const { name, tournament, owner, coach, budget } = req.body;

  const tournamentDoc = await Tournament.findOne({ _id: tournament, isDeleted: false });
  if (!tournamentDoc) throw new ApiError(404, 'Tournament not found.');

  const existing = await Team.findOne({ tournament, name });
  if (existing) throw new ApiError(409, 'A team with this name already exists in this tournament.');

  const logo = req.file ? req.file.path : null;

  const team = await Team.create({
    name,
    tournament,
    owner,
    coach,
    budget,
    remainingBudget: budget,
    logo,
    createdBy: req.user._id,
  });

  tournamentDoc.teams.push(team._id);
  await tournamentDoc.save();

  await logAction({
    actor: req.user._id,
    action: 'CREATE_TEAM',
    entityType: 'Team',
    entityId: team._id,
    details: { name: team.name, tournament },
    ipAddress: req.ip,
  });

  res.status(201).json(new ApiResponse(201, team, 'Team created successfully.'));
});

/**
 * @desc    Get all teams, optionally filtered by tournament
 * @route   GET /api/v1/teams?tournament=<id>
 * @access  Public
 */
const getAllTeams = asyncHandler(async (req, res) => {
  const filter = { isDeleted: false };
  if (req.query.tournament) filter.tournament = req.query.tournament;

  const teams = await Team.find(filter).populate('tournament', 'name').populate('players.player', 'user role');
  res.status(200).json(new ApiResponse(200, teams, 'Teams fetched successfully.'));
});

/**
 * @desc    Get a single team by id
 * @route   GET /api/v1/teams/:id
 * @access  Public
 */
const getTeamById = asyncHandler(async (req, res) => {
  const team = await Team.findOne({ _id: req.params.id, isDeleted: false })
    .populate('tournament', 'name status')
    .populate({ path: 'players.player', populate: { path: 'user', select: 'name email' } });
  if (!team) throw new ApiError(404, 'Team not found.');
  res.status(200).json(new ApiResponse(200, team, 'Team fetched successfully.'));
});

/**
 * @desc    Update team details
 * @route   PUT /api/v1/teams/:id
 * @access  Private (Manager)
 */
const updateTeam = asyncHandler(async (req, res) => {
  const team = await Team.findOne({ _id: req.params.id, isDeleted: false });
  if (!team) throw new ApiError(404, 'Team not found.');

  const { name, owner, coach, budget } = req.body;

  if (name !== undefined) team.name = name;
  if (owner !== undefined) team.owner = owner;
  if (coach !== undefined) team.coach = coach;

  if (budget !== undefined) {
    const spent = team.budget - team.remainingBudget;
    if (budget < spent) {
      throw new ApiError(400, `Cannot set budget below the amount already spent (${spent}).`);
    }
    team.remainingBudget = budget - spent;
    team.budget = budget;
  }

  if (req.file) {
    const oldLogo = team.logo;
    team.logo = req.file.path;
    if (oldLogo) await deleteCloudinaryAsset(oldLogo);
  }

  await team.save();

  await logAction({
    actor: req.user._id,
    action: 'UPDATE_TEAM',
    entityType: 'Team',
    entityId: team._id,
    details: req.body,
    ipAddress: req.ip,
  });

  res.status(200).json(new ApiResponse(200, team, 'Team updated successfully.'));
});

/**
 * @desc    Soft-delete a team
 * @route   DELETE /api/v1/teams/:id
 * @access  Private (Manager)
 */
const deleteTeam = asyncHandler(async (req, res) => {
  const team = await Team.findOne({ _id: req.params.id, isDeleted: false });
  if (!team) throw new ApiError(404, 'Team not found.');

  if (team.players.length > 0) {
    throw new ApiError(400, 'Cannot delete a team that already has players assigned.');
  }

  team.isDeleted = true;
  await team.save();

  await logAction({
    actor: req.user._id,
    action: 'DELETE_TEAM',
    entityType: 'Team',
    entityId: team._id,
    details: { name: team.name },
    ipAddress: req.ip,
  });

  res.status(200).json(new ApiResponse(200, null, 'Team deleted successfully.'));
});

module.exports = { createTeam, getAllTeams, getTeamById, updateTeam, deleteTeam };
