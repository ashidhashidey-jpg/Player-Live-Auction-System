console.log(__dirname);
require('dotenv').config();

const http = require('http');
const { Server } = require('socket.io');

const app = require('./app');
const connectDB = require('./config/db');
const logger = require('./config/logger');
const initSocket = require('./sockets/socketHandler');

const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'https://player-live-auction-system.vercel.app',
];
if (process.env.CLIENT_URL) {
  allowedOrigins.push(process.env.CLIENT_URL);
}

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true
  }
});

// Make io accessible in controllers via req.app.get('io')
app.set('io', io);
initSocket(io);

const startServer = async () => {
  try {
    console.log("1. Starting server...");
    await connectDB();
    console.log("2. MongoDB Connected");

    // Verify SMTP connection on startup
    const { verifySmtpConnection } = require('./utils/sendEmail');
    await verifySmtpConnection();

    server.listen(PORT, () => {
  console.log(`✅ Server Started on port ${PORT}`);
});

server.on("error", (err) => {
  console.error("SERVER ERROR:");
  console.error(err);
});

  } catch (err) {
    console.error("START SERVER ERROR:");
    console.error(err);
  }
};

startServer();



// Graceful shutdown & crash safety
process.on('unhandledRejection', (reason) => {
  logger.error(`Unhandled Rejection: ${reason instanceof Error ? reason.stack : reason}`);
  server.close(() => process.exit(1));
});

process.on('uncaughtException', (error) => {
  logger.error(`Uncaught Exception: ${error.stack}`);
  process.exit(1);
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully.');
  server.close(() => {
    logger.info('Process terminated.');
    process.exit(0);
  });
});
