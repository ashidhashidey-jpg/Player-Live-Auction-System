import { useEffect, useState } from 'react';
import { Gavel } from 'lucide-react';
import Card from '../../components/common/Card';
import EmptyState from '../../components/common/EmptyState';
import Avatar from '../../components/common/Avatar';
import { SkeletonCard } from '../../components/common/Skeleton';
import playerService from '../../services/playerService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { resolveFileUrl } from '../../config/constants';
import { notifyApiError } from '../../utils/toast';

const MyResults = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await playerService.getMyResults();
        setResults(data.data);
      } catch (error) {
        notifyApiError(error, 'Could not load your results.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  const auctioned = results.filter((r) => r.auctionStatus !== 'NotAuctioned');

  if (auctioned.length === 0) {
    return <Card><EmptyState icon={Gavel} title="No auction results yet" description="Once you're auctioned in an approved tournament, your result will appear here." /></Card>;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {auctioned.map((r) => (
        <Card key={r._id} accent="card-accent--player">
          <p className="text-xs font-semibold uppercase text-ink-faint">{r.tournament?.name}</p>
          <div className="mt-3 flex items-center justify-between">
            <span className={r.auctionStatus === 'Sold' ? 'badge-mint' : 'badge-gray'}>{r.auctionStatus}</span>
            <span className="text-xs text-ink-faint">{formatDate(r.updatedAt)}</span>
          </div>

          {r.auctionStatus === 'Sold' && (
            <div className="mt-4 flex items-center gap-3">
              <Avatar src={resolveFileUrl(r.soldTeam?.logo)} name={r.soldTeam?.name} />
              <div>
                <p className="font-display font-semibold text-ink">{r.soldTeam?.name}</p>
                <p className="font-mono text-sm font-bold text-mint-600">{formatCurrency(r.soldPrice)}</p>
              </div>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
};

export default MyResults;
