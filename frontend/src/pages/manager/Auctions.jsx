import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Gavel, ArrowRight } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Select from '../../components/common/Select';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonCard } from '../../components/common/Skeleton';
import auctionService from '../../services/auctionService';
import tournamentService from '../../services/tournamentService';
import { AUCTION_STATUS_COLORS } from '../../config/constants';
import { notifyApiError } from '../../utils/toast';

const Auctions = () => {
  const [searchParams] = useSearchParams();
  const initialTournament = searchParams.get('tournament') || '';

  const [tournaments, setTournaments] = useState([]);
  const [auctions, setAuctions] = useState([]);
  const [tournamentFilter, setTournamentFilter] = useState(initialTournament);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    tournamentService.getAll().then(({ data }) => setTournaments(data.data));
  }, []);

  const fetchAuctions = async () => {
    setLoading(true);
    try {
      const { data } = await auctionService.getAll(tournamentFilter ? { tournament: tournamentFilter } : undefined);
      setAuctions(data.data);
    } catch (error) {
      notifyApiError(error, 'Could not load auctions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuctions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tournamentFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Select
          value={tournamentFilter}
          onChange={(e) => setTournamentFilter(e.target.value)}
          placeholder="All tournaments"
          options={tournaments.map((t) => ({ value: t._id, label: t.name }))}
          className="w-64 !mb-0"
        />
        <Link to="/manager/auctions/create">
          <Button variant="primary" icon={Plus}>Create Auction</Button>
        </Link>
      </div>

      {loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {!loading && auctions.length === 0 && (
        <Card><EmptyState icon={Gavel} title="No auctions yet" description="Create an auction once you've approved players for a tournament." /></Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {auctions.map((a) => (
          <Card key={a._id} accent="card-accent--manager">
            <div className="flex items-center justify-between">
              <p className="font-display font-semibold text-ink">{a.name}</p>
              <span className={AUCTION_STATUS_COLORS[a.status]}>{a.status}</span>
            </div>
            <p className="mt-1 text-xs text-ink-faint">{a.tournament?.name}</p>
            <Link to={`/manager/auctions/${a._id}/live`} className="mt-4 flex items-center gap-1 text-sm font-semibold text-primary-600 hover:underline">
              {a.status === 'Live' ? 'Enter live room' : 'Open auction'} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Auctions;
