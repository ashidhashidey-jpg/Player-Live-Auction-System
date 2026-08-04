import { io } from 'socket.io-client';
import { SOCKET_URL } from '../config/constants';

let socket = null;
let currentToken = null;

/**
 * Lazily creates a single shared Socket.IO connection for the whole app.
 * Pass the current access token (optional) so the server can identify the
 * connected user; anonymous/read-only viewing is still allowed.
 */
export const getSocket = (token) => {
  if (socket) {
    if (token === currentToken) {
      return socket;
    }
    // Token has changed (e.g. login, logout, or refresh). Rebuild connection.
    socket.disconnect();
    socket = null;
  }

  currentToken = token;
  socket = io(SOCKET_URL, {
    autoConnect: true,
    withCredentials: true,
    auth: token ? { token } : {},
    transports: ['polling', 'websocket'],
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export default getSocket;
