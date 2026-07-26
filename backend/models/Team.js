const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Team name is required'],
      trim: true,
    },
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tournament',
      required: true,
    },
    logo: {
      type: String,
      default: null,
    },
    owner: {
      type: String,
      trim: true,
    },
    coach: {
      type: String,
      trim: true,
    },
    captain: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Player',
      default: null,
    },
    budget: {
      type: Number,
      required: [true, 'Total budget is required'],
      min: [0, 'Budget cannot be negative'],
    },
    remainingBudget: {
      type: Number,
      required: true,
      min: [0, 'Remaining budget cannot be negative'],
    },
    players: [
      {
        player: { type: mongoose.Schema.Types.ObjectId, ref: 'Player' },
        soldPrice: { type: Number },
        acquiredAt: { type: Date, default: Date.now },
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Ensure remainingBudget defaults to full budget on creation
teamSchema.pre('validate', function setDefaultRemainingBudget(next) {
  if (this.isNew && (this.remainingBudget === undefined || this.remainingBudget === null)) {
    this.remainingBudget = this.budget;
  }
  next();
});

teamSchema.index({ tournament: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Team', teamSchema);
