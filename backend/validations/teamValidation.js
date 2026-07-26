const { body } = require('express-validator');

const createTeamRules = [
  body('name').trim().notEmpty().withMessage('Team name is required'),
  body('tournament').notEmpty().withMessage('Tournament id is required').isMongoId(),
  body('budget').notEmpty().withMessage('Budget is required').isFloat({ gt: 0 }).withMessage('Budget must be greater than 0'),
  body('owner').optional().trim(),
  body('coach').optional().trim(),
];

const updateTeamRules = [
  body('name').optional().trim().notEmpty(),
  body('budget').optional({ checkFalsy: true }).isFloat({ gt: 0 }),
  body('owner').optional().trim(),
  body('coach').optional().trim(),
];

module.exports = { createTeamRules, updateTeamRules };
