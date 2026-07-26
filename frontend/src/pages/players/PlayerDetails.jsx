import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Card from '../../components/common/Card';
import Avatar from '../../components/common/Avatar';
import { PageSpinner } from '../../components/common/Skeleton';
import playerService from '../../services/playerService';
import { formatCurrency } from '../../utils/formatters';
import { resolveFileUrl } from '../../config/constants';
import { notifyApiError } from '../../utils/toast';

const PlayerDetails = () => {
  const { id } = useParams();
  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await playerService.getById(id);
        setPlayer(data.data);
      } catch (error) {
        notifyApiError(error, 'Could not load this player.');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) return <PageSpinner />;
  if (!player) return null;

  const stats = [
    { label: 'Age', value: player.age || '—' },
    { label: 'Role', value: player.role },
    { label: 'Batting Style', value: player.battingStyle },
    { label: 'Bowling Style', value: player.bowlingStyle || 'N/A' },
    { label: 'Experience', value: `${player.experience || 0} years` },
    { label: 'Country', value: player.country || '—' },
    { label: 'State', value: player.state || '—' },
    { label: 'Base Price', value: formatCurrency(player.basePrice) },
  ];

  return (
    <div className="space-y-6">
      <Card accent="card-accent--manager" className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <Avatar src={resolveFileUrl(player.photo)} name={player.user?.name} size="xl" />
        <div className="text-center sm:text-left">
          <h2 className="font-display text-2xl font-bold text-ink">{player.user?.name}</h2>
          <span className="badge-violet mt-2">{player.role}</span>
        </div>
      </Card>

      <Card>
        <h3 className="mb-4 font-display font-semibold text-ink">Player stats</h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label}>
              <p className="text-xs uppercase tracking-wide text-ink-faint">{s.label}</p>
              <p className="mt-1 font-medium text-ink">{s.value}</p>
            </div>
          ))}
        </div>
      </Card>

      {player.achievements?.length > 0 && (
        <Card>
          <h3 className="mb-3 font-display font-semibold text-ink">Achievements</h3>
          <ul className="list-inside list-disc space-y-1 text-sm text-ink-soft">
            {player.achievements.map((a, i) => <li key={i}>{a}</li>)}
          </ul>
        </Card>
      )}
    </div>
  );
};

export default PlayerDetails;
