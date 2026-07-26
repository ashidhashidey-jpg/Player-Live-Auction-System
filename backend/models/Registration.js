const mongoose = require('mongoose');

/**
 * Represents a Player's request to join a Tournament. This sits between
 * "Player.role/basePrice profile" and "eligible for auction" — a player
 * must have an Approved registration before they can enter a Live Auction.
 */
const registrationSchema = new mongoose.Schema(
  {
    player: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Player',
      required: true,
    },
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tournament',
      required: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    rejectionReason: {
      type: String,
      trim: true,
    },
    // Auction outcome fields, populated once the auction concludes for this player
    auctionStatus: {
      type: String,
      enum: ['NotAuctioned', 'Sold', 'Unsold'],
      default: 'NotAuctioned',
    },
    soldTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      default: null,
    },
    soldPrice: {
      type: Number,
      default: null,
    },
  },
  { timestamps: true }
);

// A player can only have one registration per tournament
registrationSchema.index({ player: 1, tournament: 1 }, { unique: true });
registrationSchema.index({ tournament: 1, status: 1 });

module.exports = mongoose.model('Registration', registrationSchema);
