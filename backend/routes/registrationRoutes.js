const express = require('express');
const router = express.Router();

const {
  joinTournament,
  getRegistrations,
  getMyRegistrations,
  approveRegistration,
  rejectRegistration,
} = require('../controllers/registrationController');

const protect = require('../middleware/auth');
const authorize = require('../middleware/role');
const { body } = require('express-validator');
const validate = require('../middleware/validate');

router.post(
  '/',
  protect,
  authorize('player'),
  [body('tournament').isMongoId().withMessage('Valid tournament id is required')],
  validate,
  joinTournament
);

router.get('/me', protect, authorize('player'), getMyRegistrations);
router.get('/', protect, authorize('manager', 'admin'), getRegistrations);
router.put('/:id/approve', protect, authorize('manager', 'admin'), approveRegistration);
router.put('/:id/reject', protect, authorize('manager', 'admin'), rejectRegistration);

module.exports = router;
