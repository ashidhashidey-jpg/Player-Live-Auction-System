const { body } = require('express-validator');

const createTournamentRules = [
  body('name').trim().notEmpty().withMessage('Tournament name is required'),
  body('startDate').notEmpty().withMessage('Start date is required').isISO8601().toDate(),
  body('endDate').notEmpty().withMessage('End date is required').isISO8601().toDate(),
  body('venue').optional().trim(),
  body('description').optional().trim().isLength({ max: 2000 }),
  body('registrationDeadline').optional({ checkFalsy: true }).isISO8601().toDate(),
];

const updateTournamentRules = [
  body('name').optional().trim().notEmpty(),
  body('startDate').optional().isISO8601().toDate(),
  body('endDate').optional().isISO8601().toDate(),
  body('status')
    .optional()
    .isIn(['Upcoming', 'RegistrationOpen', 'RegistrationClosed', 'AuctionInProgress', 'Completed', 'Cancelled']),
];

module.exports = { createTournamentRules, updateTournamentRules };
