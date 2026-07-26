import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, CheckCircle2, Trophy, Gavel } from 'lucide-react';
import { StatCard } from '../../components/common/Card';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { SkeletonCard } from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';
import dashboardService from '../../services/dashboardService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { notifyApiError } from '../../utils/toast';

const PlayerDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await dashboardService.getPlayer();
        setStats(data.data);
      } catch (error) {
        notifyApiError(error, 'Could not load your dashboard.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  if (!stats?.profile?.isProfileComplete) {
    return (
      <Card>
        <EmptyState
          icon={FileText}
          title="Complete your player profile"
          description="Add your role, base price, and details so you can start joining tournaments."
          action={<Link to="/profile"><Button variant="primary">Complete profile</Button></Link>}
        />
      </Card>
    );
  }

  const cards = [
    { label: 'Total Registrations', value: stats.totalRegistrations, icon: FileText },
    { label: 'Pending', value: stats.pending, icon: FileText },
    { label: 'Approved', value: stats.approved, icon: CheckCircle2 },
    { label: 'Times Sold', value: stats.sold, icon: Gavel },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <StatCard key={c.label} label={c.label} value={c.value} icon={c.icon} accent="card-accent--player" />
        ))}
      </div>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display font-semibold text-ink">Your registrations</h3>
          <Link to="/player/tournaments"><Button variant="outline" icon={Trophy}>Browse tournaments</Button></Link>
        </div>

        {stats.registrations.length === 0 ? (
          <EmptyState icon={Trophy} title="You haven't joined a tournament yet" />
        ) : (
          <div className="divide-y divide-primary-100">
            {stats.registrations.map((r) => (
              <div key={r._id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-ink">{r.tournament?.name}</p>
                  <p className="text-xs text-ink-faint">{formatDate(r.tournament?.startDate)}</p>
                </div>
                <div className="text-right">
                  <span className={r.status === 'Approved' ? 'badge-mint' : r.status === 'Rejected' ? 'badge-gray' : 'badge-amber'}>{r.status}</span>
                  {r.auctionStatus === 'Sold' && (
                    <p className="mt-1 text-xs font-semibold text-mint-600">Sold to {r.soldTeam?.name} for {formatCurrency(r.soldPrice)}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default PlayerDashboard;
