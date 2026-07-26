const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Player = require('../models/Player');
const Registration = require('../models/Registration');
const { deleteCloudinaryAsset } = require('../config/multer');

/**
 * @desc    Get the logged-in player's own profile
 * @route   GET /api/v1/players/me
 * @access  Private (Player)
 */
const getMyProfile = asyncHandler(async (req, res) => {
  const profile = await Player.findOne({ user: req.user._id }).populate('user', 'name email phone');
  if (!profile) throw new ApiError(404, 'Player profile not found.');
  res.status(200).json(new ApiResponse(200, profile, 'Profile fetched successfully.'));
});

/**
 * @desc    Create or update the logged-in player's profile
 * @route   PUT /api/v1/players/me
 * @access  Private (Player)
 */
const upsertMyProfile = asyncHandler(async (req, res) => {
  const { age, role, battingStyle, bowlingStyle, experience, country, state, basePrice, achievements } = req.body;

  let profile = await Player.findOne({ user: req.user._id });
  if (!profile) {
    profile = new Player({ user: req.user._id });
  }

  if (age !== undefined) profile.age = age;
  if (role !== undefined) profile.role = role;
  if (battingStyle !== undefined) profile.battingStyle = battingStyle;
  if (bowlingStyle !== undefined) profile.bowlingStyle = bowlingStyle;
  if (experience !== undefined) profile.experience = experience;
  if (country !== undefined) profile.country = country;
  if (state !== undefined) profile.state = state;
  if (basePrice !== undefined) profile.basePrice = basePrice;
  if (achievements !== undefined) profile.achievements = Array.isArray(achievements) ? achievements : [achievements];

  if (req.files?.photo?.[0]) {
    const oldPhoto = profile.photo;
    profile.photo = req.files.photo[0].path;
    if (oldPhoto) await deleteCloudinaryAsset(oldPhoto);
  }
  if (req.files?.certificates?.length) {
    if (Array.isArray(profile.certificates) && profile.certificates.length) {
      await Promise.all(profile.certificates.map((url) => deleteCloudinaryAsset(url, 'raw')));
    }
    profile.certificates = req.files.certificates.map((f) => f.path);
  }

  profile.isProfileComplete = Boolean(profile.role && profile.basePrice >= 0 && profile.age);

  await profile.save();
  res.status(200).json(new ApiResponse(200, profile, 'Profile saved successfully.'));
});

/**
 * @desc    Get all players (admin/manager view), with optional filters
 * @route   GET /api/v1/players?role=Batsman&minPrice=0&maxPrice=100000
 * @access  Private (Manager/Admin)
 */
const getAllPlayers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.minPrice || req.query.maxPrice) {
    filter.basePrice = {};
    if (req.query.minPrice) filter.basePrice.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) filter.basePrice.$lte = Number(req.query.maxPrice);
  }

  const players = await Player.find(filter).populate('user', 'name email phone isActive');
  res.status(200).json(new ApiResponse(200, players, 'Players fetched successfully.'));
});

/**
 * @desc    Get a single player's public profile by id
 * @route   GET /api/v1/players/:id
 * @access  Public
 */
const getPlayerById = asyncHandler(async (req, res) => {
  const player = await Player.findById(req.params.id).populate('user', 'name email phone');
  if (!player) throw new ApiError(404, 'Player not found.');
  res.status(200).json(new ApiResponse(200, player, 'Player fetched successfully.'));
});

/**
 * @desc    Get the auction history/results for the logged-in player
 * @route   GET /api/v1/players/me/results
 * @access  Private (Player)
 */
const getMyResults = asyncHandler(async (req, res) => {
  const profile = await Player.findOne({ user: req.user._id });
  if (!profile) throw new ApiError(404, 'Player profile not found.');

  const registrations = await Registration.find({ player: profile._id })
    .populate('tournament', 'name status startDate endDate')
    .populate('soldTeam', 'name logo')
    .sort({ createdAt: -1 });

  res.status(200).json(new ApiResponse(200, registrations, 'Auction results fetched successfully.'));
});

module.exports = { getMyProfile, upsertMyProfile, getAllPlayers, getPlayerById, getMyResults };
