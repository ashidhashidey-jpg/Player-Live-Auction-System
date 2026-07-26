const logger = require('../config/logger');

/**
 * Server-authoritative countdown timer for live auctions. One entry per
 * auctionId. The timer resets on every valid bid and, on reaching zero,
 * automatically resolves the current player (sold/unsold) exactly the same
 * way a manager pressing "Sell" would, then announces + times the next
 * player — all without any client needing to be the source of truth for
 * timing (prevents cheating via client clock manipulation).
 */
const timers = new Map();

const clearAuctionTimer = (auctionId) => {
  const existing = timers.get(String(auctionId));
  if (existing?.intervalId) clearInterval(existing.intervalId);
  timers.delete(String(auctionId));
};

const emitTimer = (io, auctionId, remainingSeconds) => {
  io.to(`auction:${auctionId}`).emit('timerUpdate', {
    auctionId: String(auctionId),
    remainingSeconds: Math.max(remainingSeconds, 0),
  });
};

const tick = async (io, auctionId) => {
  const key = String(auctionId);
  const state = timers.get(key);
  if (!state) return;

  state.remaining -= 1;
  emitTimer(io, auctionId, state.remaining);

  if (state.remaining > 0) return;

  // Time's up — auto-resolve the current player, same code path as the
  // manual "Sell" button, then move on to the next player automatically.
  clearAuctionTimer(auctionId);

  try {
    // Required here (not at top of file) to avoid a require cycle, since
    // auctionService doesn't depend on this module.
    // eslint-disable-next-line global-require
    const auctionService = require('../services/auctionService');
    const result = await auctionService.sellCurrentPlayer(auctionId);

    io.to(`auction:${auctionId}`).emit('playerResolved', {
      outcome: result.outcome,
      registration: result.registration._id,
      team: result.team?._id,
      price: result.price,
    });
    io.to(`auction:${auctionId}`).emit('auctionStateUpdated', result.auction);

    if (result.auction.status === 'Completed') {
      io.to(`auction:${auctionId}`).emit('auctionCompleted', result.auction);
      return;
    }

    if (result.auction.currentPlayer) {
      io.to(`auction:${auctionId}`).emit('playerAnnounced', {
        auctionId: key,
        currentPlayer: result.auction.currentPlayer,
      });
      startAuctionTimer(io, auctionId, result.auction.bidTimerSeconds);
    }
  } catch (err) {
    logger.error(`Auto-resolve failed for auction ${auctionId}: ${err.message}`);
  }
};

/**
 * Starts (or restarts) the countdown for an auction from `seconds`.
 */
const startAuctionTimer = (io, auctionId, seconds) => {
  clearAuctionTimer(auctionId);
  const key = String(auctionId);
  timers.set(key, { remaining: seconds, intervalId: null, paused: false, duration: seconds });
  const state = timers.get(key);
  emitTimer(io, auctionId, state.remaining);
  state.intervalId = setInterval(() => tick(io, auctionId), 1000);
};

/**
 * Restarts the countdown at full duration — called after every valid bid,
 * per the "auto reset after bid" requirement.
 */
const resetAuctionTimer = (io, auctionId, seconds) => {
  startAuctionTimer(io, auctionId, seconds);
};

const pauseAuctionTimer = (auctionId) => {
  const state = timers.get(String(auctionId));
  if (state?.intervalId) {
    clearInterval(state.intervalId);
    state.intervalId = null;
    state.paused = true;
  }
};

const resumeAuctionTimer = (io, auctionId) => {
  const state = timers.get(String(auctionId));
  if (state && state.paused) {
    state.paused = false;
    state.intervalId = setInterval(() => tick(io, auctionId), 1000);
  }
};

module.exports = {
  startAuctionTimer,
  resetAuctionTimer,
  pauseAuctionTimer,
  resumeAuctionTimer,
  clearAuctionTimer,
};
