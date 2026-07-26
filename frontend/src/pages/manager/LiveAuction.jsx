import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Play, Pause, PlayCircle, Square } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { PageSpinner } from '../../components/common/Skeleton';
import PlayerCard from '../../components/auction/PlayerCard';
import TeamBudgetCard from '../../components/auction/TeamBudgetCard';
import BidPanel from '../../components/auction/BidPanel';
import BidHistoryList from '../../components/auction/BidHistoryList';
import BidTicker from '../../components/auction/BidTicker';
import AuctionTimer from '../../components/auction/AuctionTimer';
import SoldAnimation from '../../components/auction/SoldAnimation';
import useAuction from '../../hooks/useAuction';
import auctionService from '../../services/auctionService';
import teamService from '../../services/teamService';
import { notifySuccess, notifyApiError } from '../../utils/toast';
import { AUCTION_STATUS_COLORS } from '../../config/constants';

const LiveAuction = () => {
  const { id } = useParams();
  const { auction, bids, loading, refetch } = useAuction(id);

  const [teams, setTeams] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [placing, setPlacing] = useState(false);
  const [selling, setSelling] = useState(false);
  const [statusActionLoading, setStatusActionLoading] = useState(false);
  const [soldResult, setSoldResult] = useState(null);

  useEffect(() => {
    if (!auction?.tournament?._id) return;
    teamService.getAll({ tournament: auction.tournament._id }).then(({ data }) => setTeams(data.data));
  }, [auction?.tournament?._id, auction?.currentHighestTeam]);

  useEffect(() => {
    setSelectedTeam(null);
  }, [auction?.currentPlayer?._id]);

  if (loading) return <PageSpinner label="Loading auction room…" />;
  if (!auction) return <p className="text-center text-ink-soft">Auction not found.</p>;

  const minimumBid = auction.currentHighestBid > 0 ? auction.currentHighestBid + 1 : auction.currentPlayer?.player?.basePrice || 0;

  const handleStart = async () => {
    setStatusActionLoading(true);
    try {
      await auctionService.start(id);
      notifySuccess('Auction started!');
      refetch();
    } catch (error) {
      notifyApiError(error);
    } finally {
      setStatusActionLoading(false);
    }
  };

  const handlePauseResume = async () => {
    setStatusActionLoading(true);
    try {
      if (auction.status === 'Live') {
        await auctionService.pause(id);
        notifySuccess('Auction paused.');
      } else {
        await auctionService.resume(id);
        notifySuccess('Auction resumed.');
      }
      refetch();
    } catch (error) {
      notifyApiError(error);
    } finally {
      setStatusActionLoading(false);
    }
  };

  const handleEnd = async () => {
    setStatusActionLoading(true);
    try {
      await auctionService.end(id);
      notifySuccess('Auction ended.');
      refetch();
    } catch (error) {
      notifyApiError(error);
    } finally {
      setStatusActionLoading(false);
    }
  };

  const handlePlaceBid = async (amount) => {
    setPlacing(true);
    try {
      await auctionService.placeBid(id, { team: selectedTeam._id, amount });
      notifySuccess(`Bid placed for ${selectedTeam.name}.`);
    } catch (error) {
      notifyApiError(error, 'Could not place this bid.');
    } finally {
      setPlacing(false);
    }
  };

  const handleSell = async () => {
    setSelling(true);
    try {
      const { data } = await auctionService.sell(id);
      setSoldResult({ outcome: data.data.outcome, price: data.data.price });
      refetch();
    } catch (error) {
      notifyApiError(error);
    } finally {
      setSelling(false);
    }
  };

  return (
    <div className="space-y-5">
      {soldResult && <SoldAnimation result={soldResult} onDone={() => setSoldResult(null)} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-lg font-semibold text-ink">{auction.name}</h2>
          <span className={AUCTION_STATUS_COLORS[auction.status]}>{auction.status}</span>
        </div>
        <div className="flex items-center gap-2">
          {auction.status === 'Pending' && (
            <Button variant="primary" icon={Play} loading={statusActionLoading} onClick={handleStart}>Start Auction</Button>
          )}
          {(auction.status === 'Live' || auction.status === 'Paused') && (
            <>
              <Button variant="secondary" icon={auction.status === 'Live' ? Pause : PlayCircle} loading={statusActionLoading} onClick={handlePauseResume}>
                {auction.status === 'Live' ? 'Pause' : 'Resume'}
              </Button>
              <Button variant="danger" icon={Square} loading={statusActionLoading} onClick={handleEnd}>End Auction</Button>
            </>
          )}
        </div>
      </div>

      {auction.status === 'Completed' ? (
        <Card className="text-center py-12">
          <p className="font-display text-xl font-bold text-ink">This auction has concluded</p>
          <p className="mt-2 text-sm text-ink-soft">Sold: {auction.soldPlayers?.length || 0} · Unsold: {auction.unsoldPlayers?.length || 0}</p>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <PlayerCard registration={auction.currentPlayer} />

            {auction.currentPlayer && (
              <Card className="flex flex-wrap items-center justify-between gap-4">
                <BidTicker amount={auction.currentHighestBid || auction.currentPlayer?.player?.basePrice} label={auction.currentHighestTeam ? `LEADING: ${auction.currentHighestTeam.name}` : 'BASE PRICE'} size="lg" />
                <AuctionTimer seconds={auction.bidTimerSeconds} resetKey={auction.currentHighestBid} />
              </Card>
            )}

            <Card>
              <h3 className="mb-3 font-display font-semibold text-ink">Teams</h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {teams.map((team) => (
                  <TeamBudgetCard
                    key={team._id}
                    team={team}
                    selected={selectedTeam?._id === team._id}
                    isHighestBidder={auction.currentHighestTeam?._id === team._id}
                    onSelect={setSelectedTeam}
                  />
                ))}
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <BidPanel
              minimumBid={minimumBid}
              selectedTeam={selectedTeam}
              onPlaceBid={handlePlaceBid}
              onSell={handleSell}
              placing={placing}
              selling={selling}
              disabled={auction.status !== 'Live' || !auction.currentPlayer}
            />
            <Card>
              <h3 className="mb-3 font-display font-semibold text-ink">Bid history</h3>
              <BidHistoryList bids={bids} />
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default LiveAuction;
