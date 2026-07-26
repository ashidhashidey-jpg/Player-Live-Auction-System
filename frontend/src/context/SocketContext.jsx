import { createContext, useContext, useEffect, useMemo } from 'react';
import { getSocket, disconnectSocket } from '../services/socketService';
import { getAccessToken } from '../services/api';
import { useAuthContext } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { isAuthenticated } = useAuthContext();

  const socket = useMemo(() => getSocket(getAccessToken()), [isAuthenticated]);

  useEffect(() => {
    return () => {
      // Keep the socket alive across route changes; only fully disconnect on app unmount
    };
  }, []);

  useEffect(() => {
    return () => disconnectSocket();
  }, []);

  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
};

export const useSocketContext = () => {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocketContext must be used within a SocketProvider');
  return ctx;
};

export default SocketContext;
