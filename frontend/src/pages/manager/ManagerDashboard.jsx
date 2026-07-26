import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Users, ListChecks, Wallet, Gavel, Clock } from 'lucide-react';
import { StatCard } from '../../components/common/Card';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { SkeletonCard } from '../../components/common/Skeleton';
import BudgetChart from '../../components/charts/BudgetChart';
import dashboardService from '../../services/dashboardService';
import { formatCurrency } from '../../utils/formatters';
import { notifyApiError } from '../../utils/toast';
import { AUCTION_STATUS_COLORS } from '../../config/constants';

const ManagerDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await dashboardService.getManager();
        setStats(data.data);
      } catch (error) {
        notifyApiError(error, 'Could not load dashboard.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  const cards = [
    { label: 'Upcoming Tournaments', value: stats.upcomingTournaments, icon: Trophy },
    { label: 'Completed Tournaments', value: stats.completedTournaments, icon: Clock },
    { label: 'Approved Players', value: stats.approvedPlayers, icon: Users },
    { label: 'Pending Requests', value: stats.pendingRequests, icon: ListChecks },
    { label: 'Available Teams', value: stats.availableTeams, icon: Users },
    { label: 'Budget Remaining', value: formatCurrency(stats.budgetSummary.totalRemaining), icon: Wallet },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-ink">Welcome back</h2>
          <p className="text-sm text-ink-soft">Here's what's happening across your tournaments.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/manager/tournaments"><Button variant="outline">New Tournament</Button></Link>
          <Link to="/manager/auctions"><Button variant="primary" icon={Gavel}>Go to Auctions</Button></Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <StatCard key={c.label} label={c.label} value={c.value} icon={c.icon} accent="card-accent--manager" />
        ))}
      </div>

      {stats.activeTournament && (
        <Card accent="card-accent--manager" className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase text-pink-500">Active auction in progress</p>
            <p className="mt-1 font-display text-lg font-bold text-ink">{stats.activeTournament.name}</p>
          </div>
          <Link to="/manager/auctions"><Button variant="primary">View live auction</Button></Link>
        </Card>
      )}

      <Card>
        <h3 className="mb-2 font-display font-semibold text-ink">Recent auctions</h3>
        {stats.auctions.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-soft">No auctions created yet.</p>
        ) : (
          <div className="divide-y divide-primary-100">
            {stats.auctions.slice(0, 5).map((a) => (
              <div key={a._id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-ink">{a.name}</p>
                  <p className="text-xs text-ink-faint">{a.tournament?.name}</p>
                </div>
                <span className={AUCTION_STATUS_COLORS[a.status]}>{a.status}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default ManagerDashboard;
