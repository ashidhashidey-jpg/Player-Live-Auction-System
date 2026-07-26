import { ROLES } from '../config/constants';

export const roleLabel = (role) => {
  switch (role) {
    case ROLES.ADMIN:
      return 'Administrator';
    case ROLES.MANAGER:
      return 'Auction Manager';
    case ROLES.PLAYER:
      return 'Player';
    default:
      return role;
  }
};

export const dashboardPathForRole = (role) => {
  switch (role) {
    case ROLES.ADMIN:
      return '/admin/dashboard';
    case ROLES.MANAGER:
      return '/manager/dashboard';
    case ROLES.PLAYER:
      return '/player/dashboard';
    default:
      return '/';
  }
};

export const roleAccentClass = (role) => {
  switch (role) {
    case ROLES.ADMIN:
      return 'card-accent--admin';
    case ROLES.MANAGER:
      return 'card-accent--manager';
    case ROLES.PLAYER:
      return 'card-accent--player';
    default:
      return '';
  }
};
