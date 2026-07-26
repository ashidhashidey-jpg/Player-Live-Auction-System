import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Users, ListChecks, Gavel, MapPin, Calendar } from 'lucide-react';
import Card, { StatCard } from '../../components/common/Card';
import Button from '../../components/common/Button';
import { PageSpinner } from '../../components/common/Skeleton';
import tournamentService from '../../services/tournamentService';
import { formatDate } from '../../utils/formatters';
import { TOURNAMENT_STATUS_COLORS } from '../../config/constants';
import { notifyApiError } from '../../utils/toast';

const TournamentDetails = () => {
  const { id } = useParams();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await tournamentService.getSummary(id);
        setSummary(data.data);
      } catch (error) {
        notifyApiError(error, 'Could not load tournament details.');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) return <PageSpinner label="Loading tournament…" />;
  if (!summary) return null;

  const { tournament, teamCount, totalRegistrations, pendingRegistrations, approvedRegistrations } = summary;

  return (
    <div className="space-y-6">
      <Card accent="card-accent--manager">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className={TOURNAMENT_STATUS_COLORS[tournament.status]}>{tournament.status}</span>
            <h2 className="mt-2 font-display text-2xl font-bold text-ink">{tournament.name}</h2>
            <div className="mt-2 flex flex-wrap gap-4 text-sm text-ink-soft">
              <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {tournament.venue || 'TBD'}</span>
              <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {formatDate(tournament.startDate)} – {formatDate(tournament.endDate)}</span>
            </div>
            {tournament.description && <p className="mt-3 max-w-2xl text-sm text-ink-soft">{tournament.description}</p>}
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Teams" value={teamCount} icon={Users} accent="card-accent--manager" />
        <StatCard label="Total Registrations" value={totalRegistrations} icon={ListChecks} accent="card-accent--manager" />
        <StatCard label="Pending Approvals" value={pendingRegistrations} icon={ListChecks} accent="card-accent--manager" />
        <StatCard label="Approved Players" value={approvedRegistrations} icon={Users} accent="card-accent--manager" />
      </div>

      <div className="flex flex-wrap gap-3">
        <Link to={`/manager/teams?tournament=${tournament._id}`}><Button variant="outline" icon={Users}>Manage Teams</Button></Link>
        <Link to={`/manager/approvals?tournament=${tournament._id}`}><Button variant="outline" icon={ListChecks}>Review Registrations</Button></Link>
        <Link to={`/manager/auctions?tournament=${tournament._id}`}><Button variant="primary" icon={Gavel}>Go to Auction</Button></Link>
      </div>
    </div>
  );
};

export default TournamentDetails;
