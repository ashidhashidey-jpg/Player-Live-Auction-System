const express = require('express');
const router = express.Router();

const {
  createTournament,
  getAllTournaments,
  getTournamentById,
  updateTournament,
  deleteTournament,
  getTournamentSummary,
} = require('../controllers/tournamentController');

const protect = require('../middleware/auth');
const authorize = require('../middleware/role');
const validate = require('../middleware/validate');
const upload = require('../config/multer');
const { createTournamentRules, updateTournamentRules } = require('../validations/tournamentValidation');

// Public
router.get('/', getAllTournaments);
router.get('/:id', getTournamentById);

// Manager only
router.post(
  '/',
  protect,
  authorize('manager', 'admin'),
  upload.single('logo'),
  createTournamentRules,
  validate,
  createTournament
);
router.put(
  '/:id',
  protect,
  authorize('manager', 'admin'),
  upload.single('logo'),
  updateTournamentRules,
  validate,
  updateTournament
);
router.delete('/:id', protect, authorize('manager', 'admin'), deleteTournament);
router.get('/:id/summary', protect, authorize('manager', 'admin'), getTournamentSummary);

module.exports = router;
