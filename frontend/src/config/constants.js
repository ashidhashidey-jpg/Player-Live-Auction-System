// Central place for constants that must stay in sync with the backend
// (models/User.js, models/Tournament.js, models/Registration.js, models/Auction.js)

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
export const APP_NAME = import.meta.env.VITE_APP_NAME || 'Auction11';

export const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  PLAYER: 'player',
};

export const TOURNAMENT_STATUS = {
  UPCOMING: 'Upcoming',
  REGISTRATION_OPEN: 'RegistrationOpen',
  REGISTRATION_CLOSED: 'RegistrationClosed',
  AUCTION_IN_PROGRESS: 'AuctionInProgress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export const TOURNAMENT_STATUS_COLORS = {
  Upcoming: 'badge-amber',
  RegistrationOpen: 'badge-mint',
  RegistrationClosed: 'badge-gray',
  AuctionInProgress: 'badge-pink',
  Completed: 'badge-violet',
  Cancelled: 'badge-gray',
};

export const REGISTRATION_STATUS = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
};

export const AUCTION_STATUS = {
  PENDING: 'Pending',
  LIVE: 'Live',
  PAUSED: 'Paused',
  COMPLETED: 'Completed',
};

export const AUCTION_STATUS_COLORS = {
  Pending: 'badge-amber',
  Live: 'badge-pink',
  Paused: 'badge-gray',
  Completed: 'badge-violet',
};

export const BATTING_STYLES = ['Right-Handed', 'Left-Handed', 'Not Applicable'];

export const PLAYING_ROLES = [
  'Batsman',
  'Bowler',
  'All-Rounder',
  'Wicket-Keeper',
  'Forward',
  'Midfielder',
  'Defender',
  'Goalkeeper',
  'Other',
];

export const PAGE_SIZE = 10;

// Backend static file base (uploads are served from the API host, not under /api/v1)
export const FILE_BASE_URL = API_BASE_URL.replace(/\/api\/v1\/?$/, '');

export const resolveFileUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${FILE_BASE_URL}${path}`;
};
