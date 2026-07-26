import { useEffect, useState } from 'react';
import { Users, Shield, Trophy, Gavel, TrendingUp, Clock, CheckCircle2, IndianRupee } from 'lucide-react';
import { StatCard } from '../../components/common/Card';
import Card from '../../components/common/Card';
import { SkeletonCard } from '../../components/common/Skeleton';
import PlayerRoleChart from '../../components/charts/PlayerRoleChart';
import dashboardService from '../../services/dashboardService';
import { formatCurrency } from '../../utils/formatters';
import { notifyApiError } from '../../utils/toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await dashboardService.getAdmin();
        setStats(data.data);
      } catch (error) {
        notifyApiError(error, 'Could not load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  const cards = [
    { label: 'Total Players', value: stats.totalPlayers, icon: Users },
    { label: 'Auction Managers', value: stats.totalManagers, icon: Shield },
    { label: 'Tournaments', value: stats.totalTournaments, icon: Trophy },
    { label: 'Total Auctions', value: stats.totalAuctions, icon: Gavel },
    { label: 'Running Auctions', value: stats.runningAuctions, icon: Clock },
    { label: 'Completed Auctions', value: stats.completedAuctions, icon: CheckCircle2 },
    { label: 'Pending Approvals', value: stats.pendingRegistrations, icon: Clock },
    { label: 'Players Sold', value: stats.soldPlayers, icon: TrendingUp },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <StatCard key={c.label} label={c.label} value={c.value} icon={c.icon} accent="card-accent--admin" />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card accent="card-accent--admin" className="lg:col-span-1 flex flex-col items-center justify-center text-center">
          <IndianRupee className="h-6 w-6 text-primary-400" />
          <p className="mt-2 text-xs font-medium uppercase tracking-wide text-ink-faint">Total Revenue</p>
          <p className="mt-1 font-display text-3xl font-bold text-ink">{formatCurrency(stats.revenue)}</p>
          <p className="mt-2 text-xs text-ink-soft">
            Team budgets: {formatCurrency(stats.teamStats.totalRemaining)} remaining of{' '}
            {formatCurrency(stats.teamStats.totalBudget)}
          </p>
        </Card>

        <Card className="lg:col-span-2">
          <h3 className="mb-2 font-display font-semibold text-ink">Player role distribution</h3>
          <PlayerRoleChart data={stats.playerStatsByRole} />
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
