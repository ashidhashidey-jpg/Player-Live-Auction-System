import Avatar from '../common/Avatar';
import BidTicker from './BidTicker';
import { formatCurrency } from '../../utils/formatters';
import { resolveFileUrl } from '../../config/constants';

const PlayerCard = ({ registration }) => {
  const player = registration?.player;
  const user = player?.user;

  if (!player) {
    return (
      <div className="card flex flex-col items-center justify-center gap-3 py-16 text-center">
        <p className="font-display text-lg font-semibold text-ink">No player is currently on the block</p>
        <p className="text-sm text-ink-soft">Start the auction or wait for the next player to load.</p>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <Avatar src={resolveFileUrl(player.photo)} name={user?.name} size="xl" />
        <div className="flex-1 text-center sm:text-left">
          <h2 className="font-display text-2xl font-bold text-ink">{user?.name}</h2>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <span className="badge-violet">{player.role}</span>
            {player.age && <span className="badge-gray">{player.age} yrs</span>}
            {player.country && <span className="badge-gray">{player.country}</span>}
          </div>
          <p className="mt-2 text-sm text-ink-soft">
            Base Price: <span className="font-mono font-semibold text-ink">{formatCurrency(player.basePrice)}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PlayerCard;
