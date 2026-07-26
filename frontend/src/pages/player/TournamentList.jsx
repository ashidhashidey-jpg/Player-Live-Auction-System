import { useEffect, useState } from 'react';
import { Trophy, MapPin, Calendar, CheckCircle2 } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonCard } from '../../components/common/Skeleton';
import tournamentService from '../../services/tournamentService';
import registrationService from '../../services/registrationService';
import { formatDate } from '../../utils/formatters';
import { resolveFileUrl, TOURNAMENT_STATUS_COLORS } from '../../config/constants';
import { notifySuccess, notifyApiError } from '../../utils/toast';

const TournamentList = () => {
  const [tournaments, setTournaments] = useState([]);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joiningId, setJoiningId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tRes, rRes] = await Promise.all([tournamentService.getAll(), registrationService.getMine()]);
      setTournaments(tRes.data.data);
      setMyRegistrations(rRes.data.data);
    } catch (error) {
      notifyApiError(error, 'Could not load tournaments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const registrationFor = (tournamentId) => myRegistrations.find((r) => r.tournament?._id === tournamentId);

  const handleJoin = async (tournamentId) => {
    setJoiningId(tournamentId);
    try {
      await registrationService.join(tournamentId);
      notifySuccess('Registration request submitted!');
      fetchData();
    } catch (error) {
      notifyApiError(error, 'Could not join this tournament. Make sure your profile is complete.');
    } finally {
      setJoiningId(null);
    }
  };

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  if (tournaments.length === 0) {
    return <Card><EmptyState icon={Trophy} title="No tournaments available yet" description="Check back soon — new tournaments will appear here." /></Card>;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tournaments.map((t) => {
        const registration = registrationFor(t._id);
        const canJoin = ['RegistrationOpen', 'Upcoming'].includes(t.status);

        return (
          <Card key={t._id} accent="card-accent--player">
            <div className="flex items-center justify-between">
              {t.logo ? (
                <img src={resolveFileUrl(t.logo)} alt="" className="h-10 w-10 rounded-lg object-cover" />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary-500"><Trophy className="h-5 w-5" /></div>
              )}
              <span className={TOURNAMENT_STATUS_COLORS[t.status]}>{t.status}</span>
            </div>
            <p className="mt-3 font-display font-semibold text-ink">{t.name}</p>
            <div className="mt-2 space-y-1 text-xs text-ink-soft">
              <p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {t.venue || 'Venue TBD'}</p>
              <p className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> {formatDate(t.startDate)}</p>
            </div>

            <div className="mt-4">
              {registration ? (
                <div className="flex items-center gap-1.5 text-sm font-medium text-mint-600">
                  <CheckCircle2 className="h-4 w-4" /> {registration.status}
                </div>
              ) : (
                <Button variant="primary" className="w-full" disabled={!canJoin} loading={joiningId === t._id} onClick={() => handleJoin(t._id)}>
                  {canJoin ? 'Join tournament' : 'Registration closed'}
                </Button>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
};

export default TournamentList;
