const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tournament name is required'],
      trim: true,
      unique: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    venue: {
      type: String,
      trim: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
      validate: {
        validator: function validateEndDate(value) {
          return !this.startDate || value >= this.startDate;
        },
        message: 'End date must be on or after the start date',
      },
    },
    registrationDeadline: {
      type: Date,
    },
    logo: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ['Upcoming', 'RegistrationOpen', 'RegistrationClosed', 'AuctionInProgress', 'Completed', 'Cancelled'],
      default: 'Upcoming',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    teams: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Team' }],
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

tournamentSchema.index({ status: 1 });
tournamentSchema.index({ createdBy: 1 });

module.exports = mongoose.model('Tournament', tournamentSchema);
