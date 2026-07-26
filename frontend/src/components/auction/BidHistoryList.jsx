import { formatCurrency, timeAgo } from '../../utils/formatters';
import EmptyState from '../common/EmptyState';
import { Gavel } from 'lucide-react';

const BidHistoryList = ({ bids = [] }) => {
  if (bids.length === 0) {
    return <EmptyState icon={Gavel} title="No bids yet" description="Bids on this player will appear here as they're placed." />;
  }

  return (
    <ul className="space-y-2 max-h-80 overflow-y-auto pr-1">
      {bids.map((bid) => (
        <li key={bid._id} className="flex items-center justify-between rounded-xl bg-primary-50/60 px-3.5 py-2.5">
          <div>
            <p className="text-sm font-semibold text-ink">{bid.team?.name}</p>
            <p className="text-xs text-ink-faint">{timeAgo(bid.createdAt)}</p>
          </div>
          <p className="font-mono text-sm font-bold text-primary-600">{formatCurrency(bid.amount)}</p>
        </li>
      ))}
    </ul>
  );
};

export default BidHistoryList;
