const { body } = require('express-validator');

const createAuctionRules = [
  body('tournament').notEmpty().withMessage('Tournament id is required').isMongoId(),
  body('name').optional().trim(),
  body('bidTimerSeconds').optional().isInt({ min: 5, max: 300 }),
];

const placeBidRules = [
  body('team').notEmpty().withMessage('Team id is required').isMongoId(),
  body('amount').notEmpty().withMessage('Bid amount is required').isFloat({ gt: 0 }).withMessage('Bid amount must be greater than 0'),
];

const sellPlayerRules = [
  body('team').optional().isMongoId(),
];

module.exports = { createAuctionRules, placeBidRules, sellPlayerRules };
