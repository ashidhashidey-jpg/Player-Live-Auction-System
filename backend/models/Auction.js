const mongoose = require('mongoose');

/**
 * Represents a single Auction session for a Tournament. Holds the queue of
 * approved players to be auctioned, the currently active player, and the
 * overall lifecycle status (Pending -> Live -> Completed).
 */
const auctionSchema = new mongoose.Schema(
  {
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tournament',
      required: true,
    },
    name: {
      type: String,
      trim: true,
      default: 'Player Auction',
    },
    status: {
      type: String,
      enum: ['Pending', 'Live', 'Paused', 'Completed'],
      default: 'Pending',
    },
    // Ordered queue of player registration ids awaiting auction
    playerQueue: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Registration' }],
    currentPlayer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Registration',
      default: null,
    },
    currentHighestBid: {
      type: Number,
      default: 0,
    },
    currentHighestTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      default: null,
    },
    bidTimerSeconds: {
      type: Number,
      default: 30,
    },
    soldPlayers: [
      {
        registration: { type: mongoose.Schema.Types.ObjectId, ref: 'Registration' },
        team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
        price: Number,
        soldAt: { type: Date, default: Date.now },
      },
    ],
    unsoldPlayers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Registration' }],
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

auctionSchema.index({ tournament: 1, status: 1 });

module.exports = mongoose.model('Auction', auctionSchema);
