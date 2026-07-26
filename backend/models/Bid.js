const mongoose = require('mongoose');

/**
 * Immutable audit-trail record of every bid placed during a live auction.
 * Never updated after creation — the "current highest bid" lives on the
 * Auction document; this collection is purely historical/for reporting.
 */
const bidSchema = new mongoose.Schema(
  {
    auction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Auction',
      required: true,
    },
    registration: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Registration',
      required: true,
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: [0, 'Bid amount cannot be negative'],
    },
    placedBy: {
      // the Auction Manager who entered the bid on the team's behalf
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

bidSchema.index({ auction: 1, registration: 1, createdAt: -1 });
bidSchema.index({ team: 1 });

module.exports = mongoose.model('Bid', bidSchema);
