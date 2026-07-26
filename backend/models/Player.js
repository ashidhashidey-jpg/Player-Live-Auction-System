const mongoose = require('mongoose');

/**
 * Extended profile information for a Player, linked one-to-one with a
 * User document (role = 'player'). Kept separate from User so auction-
 * specific fields (basePrice, soldPrice, soldTeam, etc.) don't bloat the
 * authentication collection and can evolve independently per tournament.
 */
const playerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    age: {
      type: Number,
      min: 10,
      max: 60,
    },
    role: {
      // playing role, e.g. Batsman, Bowler, All-Rounder, Wicket-Keeper, Forward, Goalkeeper
      type: String,
      required: [true, 'Playing role is required'],
      trim: true,
    },
    battingStyle: {
      type: String,
      enum: ['Right-Handed', 'Left-Handed', 'Not Applicable'],
      default: 'Not Applicable',
    },
    bowlingStyle: {
      type: String,
      trim: true,
      default: 'Not Applicable',
    },
    experience: {
      type: Number, // years of experience
      min: 0,
      default: 0,
    },
    country: { type: String, trim: true },
    state: { type: String, trim: true },
    photo: { type: String, default: null },
    certificates: [{ type: String }],
    achievements: [{ type: String }],
    basePrice: {
      type: Number,
      required: [true, 'Base price is required'],
      min: [0, 'Base price cannot be negative'],
    },
    isProfileComplete: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

playerSchema.index({ role: 1 });
playerSchema.index({ basePrice: 1 });

module.exports = mongoose.model('Player', playerSchema);
