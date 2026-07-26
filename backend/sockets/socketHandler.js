const jwt = require('jsonwebtoken');
const logger = require('../config/logger');
const User = require('../models/User');

/**
 * Initializes Socket.IO event handling for the live auction room model.
 * Clients join a room named `auction:<auctionId>` to receive real-time
 * events: newBid, playerResolved, auctionStateUpdated, auctionStarted,
 * auctionCompleted. Authentication is optional for viewers but required
 * for any server-side privileged actions (which are still enforced via
 * the REST API + JWT, not through sockets directly).
 */
const initSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (token) {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);
        if (user && user.isActive) {
          socket.user = { id: user._id.toString(), role: user.role, name: user.name };
        }
      }
      next();
    } catch (err) {
      // Allow unauthenticated/anonymous viewers to still connect (read-only)
      next();
    }
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id} ${socket.user ? `(user: ${socket.user.name})` : '(anonymous)'}`);

    socket.on('joinAuction', (auctionId) => {
      if (!auctionId) return;
      socket.join(`auction:${auctionId}`);
      socket.emit('joinedAuction', { auctionId });
      logger.debug(`Socket ${socket.id} joined auction:${auctionId}`);
    });

    socket.on('leaveAuction', (auctionId) => {
      if (!auctionId) return;
      socket.leave(`auction:${auctionId}`);
    });

    socket.on('disconnect', (reason) => {
      logger.info(`Socket disconnected: ${socket.id} (${reason})`);
    });
  });
};

module.exports = initSocket;
