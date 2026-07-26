const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');
const Auction = require('../models/Auction');
const Team = require('../models/Team');
const Registration = require('../models/Registration');
const Bid = require('../models/Bid');
const Player = require('../models/Player');

/**
 * Loads the next pending player from the auction's queue into
 * `currentPlayer` and resets the bidding state. If the queue is empty,
 * the auction is automatically marked Completed.
 */
const loadNextPlayer = async (auctionId) => {
  const auction = await Auction.findById(auctionId);
  if (!auction) throw new ApiError(404, 'Auction not found');

  if (auction.playerQueue.length === 0) {
    auction.status = 'Completed';
    auction.currentPlayer = null;
    auction.currentHighestBid = 0;
    auction.currentHighestTeam = null;
    auction.completedAt = new Date();
    await auction.save();
    return auction;
  }

  const nextRegistrationId = auction.playerQueue.shift();
  auction.currentPlayer = nextRegistrationId;
  auction.currentHighestBid = 0;
  auction.currentHighestTeam = null;
  await auction.save();
  return auction;
};

/**
 * Validates and records a bid against the currently active player in a live
 * auction. Performs all four checks required by the workflow:
 *   1. Auction status must be Live
 *   2. The player must not already be sold
 *   3. The new bid must exceed the current highest bid (or meet the base price
 *      if this is the first bid)
 *   4. The bidding team must have enough remaining budget
 *
 * Uses a MongoDB transaction so the Auction update and Bid record are
 * written atomically, preventing race conditions when multiple managers or
 * concurrent requests attempt to bid at the same time.
 */
const placeBid = async ({ auctionId, teamId, amount, placedBy }) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const auction = await Auction.findById(auctionId).session(session);
      if (!auction) throw new ApiError(404, 'Auction not found');

      // Check 1: Auction must be Live
      if (auction.status !== 'Live') {
        throw new ApiError(400, `Cannot place bid. Auction status is '${auction.status}', not 'Live'.`);
      }

      if (!auction.currentPlayer) {
        throw new ApiError(400, 'No player is currently up for auction.');
      }

      const registration = await Registration.findById(auction.currentPlayer)
        .populate('player')
        .session(session);
      if (!registration) throw new ApiError(404, 'Current player registration not found');

      // Check 2: Player must not already be sold
      if (registration.auctionStatus === 'Sold') {
        throw new ApiError(400, 'This player has already been sold.');
      }

      // Check 3: Bid must exceed current highest bid (or meet base price if first bid)
      const minimumRequired =
        auction.currentHighestBid > 0 ? auction.currentHighestBid : registration.player.basePrice;

      if (amount < minimumRequired) {
        throw new ApiError(
          400,
          `Bid must be at least ${minimumRequired}. Current highest bid is ${auction.currentHighestBid}.`
        );
      }
      if (auction.currentHighestBid > 0 && amount <= auction.currentHighestBid) {
        throw new ApiError(400, `Bid must exceed the current highest bid of ${auction.currentHighestBid}.`);
      }

      const team = await Team.findById(teamId).session(session);
      if (!team) throw new ApiError(404, 'Team not found');

      if (String(team.tournament) !== String(auction.tournament)) {
        throw new ApiError(400, 'This team does not belong to the tournament being auctioned.');
      }

      // Check 4: Team must have enough remaining budget
      if (team.remainingBudget < amount) {
        throw new ApiError(
          400,
          `Insufficient budget. Team has ${team.remainingBudget} remaining, bid requires ${amount}.`
        );
      }

      // Record the bid (audit trail — never mutated afterward)
      const [bid] = await Bid.create(
        [
          {
            auction: auction._id,
            registration: registration._id,
            team: team._id,
            amount,
            placedBy,
          },
        ],
        { session }
      );

      // Update the auction's live highest-bid pointer
      auction.currentHighestBid = amount;
      auction.currentHighestTeam = team._id;
      await auction.save({ session });

      result = { auction, bid, registration, team };
    });

    return result;
  } finally {
    session.endSession();
  }
};

/**
 * Finalizes the sale of the currently active player: assigns the player to
 * the winning team, deducts the team's budget, marks the registration as
 * Sold, records the sale on the Auction document, and advances the queue
 * to the next player. If no bids were placed, the player is marked Unsold
 * instead and no budget/team changes occur.
 */
const sellCurrentPlayer = async (auctionId) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const auction = await Auction.findById(auctionId).session(session);
      if (!auction) throw new ApiError(404, 'Auction not found');
      if (auction.status !== 'Live') {
        throw new ApiError(400, `Cannot sell player. Auction status is '${auction.status}'.`);
      }
      if (!auction.currentPlayer) {
        throw new ApiError(400, 'No player is currently up for auction.');
      }

      const registration = await Registration.findById(auction.currentPlayer).session(session);
      if (!registration) throw new ApiError(404, 'Registration not found');

      if (auction.currentHighestBid > 0 && auction.currentHighestTeam) {
        // Sold path
        const team = await Team.findById(auction.currentHighestTeam).session(session);
        if (!team) throw new ApiError(404, 'Winning team not found');

        if (team.remainingBudget < auction.currentHighestBid) {
          throw new ApiError(400, 'Team no longer has sufficient budget to complete this sale.');
        }

        team.remainingBudget -= auction.currentHighestBid;
        team.players.push({ player: registration.player, soldPrice: auction.currentHighestBid });
        await team.save({ session });

        registration.auctionStatus = 'Sold';
        registration.soldTeam = team._id;
        registration.soldPrice = auction.currentHighestBid;
        await registration.save({ session });

        auction.soldPlayers.push({
          registration: registration._id,
          team: team._id,
          price: auction.currentHighestBid,
        });

        result = { outcome: 'Sold', registration, team, price: auction.currentHighestBid };
      } else {
        // Unsold path — no bids were placed
        registration.auctionStatus = 'Unsold';
        await registration.save({ session });
        auction.unsoldPlayers.push(registration._id);
        result = { outcome: 'Unsold', registration };
      }

      auction.currentPlayer = null;
      auction.currentHighestBid = 0;
      auction.currentHighestTeam = null;
      await auction.save({ session });
    });

    // Load the next player outside the transaction (independent operation)
    const auctionAfter = await loadNextPlayer(auctionId);
    result.auction = auctionAfter;
    return result;
  } finally {
    session.endSession();
  }
};

module.exports = { loadNextPlayer, placeBid, sellCurrentPlayer };
