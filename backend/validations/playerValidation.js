const { body } = require('express-validator');

const upsertProfileRules = [
  body('age').optional({ checkFalsy: true }).isInt({ min: 10, max: 60 }).withMessage('Age must be between 10 and 60'),
  body('role').trim().notEmpty().withMessage('Playing role is required'),
  body('battingStyle').optional().isIn(['Right-Handed', 'Left-Handed', 'Not Applicable']),
  body('bowlingStyle').optional().trim(),
  body('experience').optional({ checkFalsy: true }).isInt({ min: 0 }).withMessage('Experience cannot be negative'),
  body('country').optional().trim(),
  body('state').optional().trim(),
  body('basePrice').notEmpty().withMessage('Base price is required').isFloat({ min: 0 }),
];

module.exports = { upsertProfileRules };
