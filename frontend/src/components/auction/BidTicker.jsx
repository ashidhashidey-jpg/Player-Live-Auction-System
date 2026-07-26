import { formatNumber } from '../../utils/formatters';

/**
 * The app's signature motif: a pulsing "live" dot beside a monospace price
 * that reads like a scoreboard. Used on the landing hero and the Live Auction room.
 */
const BidTicker = ({ amount, label = 'CURRENT BID', size = 'md' }) => {
  const textSize = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-sm' : 'text-base';

  return (
    <div className="bid-ticker">
      <span className="bid-ticker__dot" />
      <span className="flex flex-col leading-tight">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-white/60">{label}</span>
        <span key={amount} className={`bid-ticker__amount animate-tickUp ${textSize}`}>
          ₹{formatNumber(amount)}
        </span>
      </span>
    </div>
  );
};

export default BidTicker;
