import { useEffect, useState, useCallback } from 'react';
import auctionService from '../services/auctionService';
import { useSocketContext } from '../context/SocketContext';

/**
 * Loads the current state of a live auction and keeps it in sync in
 * real time via Socket.IO. Used by the Live Auction Room page.
 */
const useAuction = (auctionId) => {
  const socket = useSocketContext();
  const [auction, setAuction] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAuction = useCallback(async () => {
    if (!auctionId) return;
    try {
      const { data } = await auctionService.getById(auctionId);
      setAuction(data.data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [auctionId]);

  const fetchBids = useCallback(async () => {
    if (!auctionId || !auction?.currentPlayer?._id) {
      setBids([]);
      return;
    }
    try {
      const { data } = await auctionService.getBidHistory(auctionId, {
        registration: auction.currentPlayer._id,
      });
      setBids(data.data);
    } catch {
      setBids([]);
    }
  }, [auctionId, auction?.currentPlayer?._id]);

  useEffect(() => {
    fetchAuction();
  }, [fetchAuction]);

  useEffect(() => {
    fetchBids();
  }, [fetchBids]);

  useEffect(() => {
    if (!socket || !auctionId) return;

    socket.emit('joinAuction', auctionId);

    const handleNewBid = (payload) => {
      if (payload.auctionId !== auctionId) return;
      setAuction((prev) =>
        prev
          ? { ...prev, currentHighestBid: payload.amount, currentHighestTeam: { _id: payload.teamId, name: payload.teamName } }
          : prev
      );
      setBids((prev) => [
        { _id: `live-${Date.now()}`, amount: payload.amount, team: { name: payload.teamName }, createdAt: payload.placedAt },
        ...prev,
      ]);
    };

    const handlePlayerResolved = () => {
      fetchAuction();
    };

    const handleAuctionStateUpdated = (updatedAuction) => {
      setAuction(updatedAuction);
    };

    const handleAuctionCompleted = (updatedAuction) => {
      setAuction(updatedAuction);
    };

    socket.on('newBid', handleNewBid);
    socket.on('playerResolved', handlePlayerResolved);
    socket.on('auctionStateUpdated', handleAuctionStateUpdated);
    socket.on('auctionStarted', handleAuctionStateUpdated);
    socket.on('auctionCompleted', handleAuctionCompleted);

    return () => {
      socket.emit('leaveAuction', auctionId);
      socket.off('newBid', handleNewBid);
      socket.off('playerResolved', handlePlayerResolved);
      socket.off('auctionStateUpdated', handleAuctionStateUpdated);
      socket.off('auctionStarted', handleAuctionStateUpdated);
      socket.off('auctionCompleted', handleAuctionCompleted);
    };
  }, [socket, auctionId, fetchAuction]);

  return { auction, bids, loading, error, refetch: fetchAuction };
};

export default useAuction;
