const express = require('express');
const router = express.Router();

const {
  getMyProfile,
  upsertMyProfile,
  getAllPlayers,
  getPlayerById,
  getMyResults,
} = require('../controllers/playerController');

const protect = require('../middleware/auth');
const authorize = require('../middleware/role');
const validate = require('../middleware/validate');
const upload = require('../config/multer');
const { upsertProfileRules } = require('../validations/playerValidation');

// Player-only "me" routes (declared before /:id to avoid route collisions)
router.get('/me', protect, authorize('player'), getMyProfile);
router.put(
  '/me',
  protect,
  authorize('player'),
  upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'certificates', maxCount: 5 },
  ]),
  upsertProfileRules,
  validate,
  upsertMyProfile
);
router.get('/me/results', protect, authorize('player'), getMyResults);

// Manager/Admin browsing
router.get('/', protect, authorize('manager', 'admin'), getAllPlayers);
router.get('/:id', getPlayerById);

module.exports = router;
