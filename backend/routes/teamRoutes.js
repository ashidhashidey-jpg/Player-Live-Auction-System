const express = require('express');
const router = express.Router();

const { createTeam, getAllTeams, getTeamById, updateTeam, deleteTeam } = require('../controllers/teamController');
const { getBidsByTeam } = require('../controllers/bidController');

const protect = require('../middleware/auth');
const authorize = require('../middleware/role');
const validate = require('../middleware/validate');
const upload = require('../config/multer');
const { createTeamRules, updateTeamRules } = require('../validations/teamValidation');

// Public
router.get('/', getAllTeams);
router.get('/:id', getTeamById);

// Manager only
router.post('/', protect, authorize('manager', 'admin'), upload.single('logo'), createTeamRules, validate, createTeam);
router.put('/:id', protect, authorize('manager', 'admin'), upload.single('logo'), updateTeamRules, validate, updateTeam);
router.delete('/:id', protect, authorize('manager', 'admin'), deleteTeam);
router.get('/:teamId/bids', protect, authorize('manager', 'admin'), getBidsByTeam);

module.exports = router;
