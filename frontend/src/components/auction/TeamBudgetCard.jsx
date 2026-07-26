import clsx from 'clsx';
import Avatar from '../common/Avatar';
import { formatCurrency } from '../../utils/formatters';
import { resolveFileUrl } from '../../config/constants';

const TeamBudgetCard = ({ team, isHighestBidder, onSelect, selected }) => {
  const percentUsed = team.budget ? Math.round(((team.budget - team.remainingBudget) / team.budget) * 100) : 0;

  return (
    <button
      onClick={() => onSelect?.(team)}
      className={clsx(
        'w-full rounded-xl2 border p-3.5 text-left transition-all',
        selected ? 'border-primary-400 ring-2 ring-primary-100 bg-primary-50/50' : 'border-primary-100 bg-white hover:border-primary-200',
        isHighestBidder && 'border-mint-400 ring-2 ring-mint-100'
      )}
    >
      <div className="flex items-center gap-2.5">
        <Avatar src={resolveFileUrl(team.logo)} name={team.name} size="sm" />
        <div className="flex-1">
          <p className="text-sm font-semibold text-ink">{team.name}</p>
          <p className="font-mono text-xs text-ink-soft">{formatCurrency(team.remainingBudget)} left</p>
        </div>
        {isHighestBidder && <span className="badge-mint">Leading</span>}
      </div>
      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-primary-100">
        <div className="h-full rounded-full bg-primary-400" style={{ width: `${percentUsed}%` }} />
      </div>
    </button>
  );
};

export default TeamBudgetCard;
