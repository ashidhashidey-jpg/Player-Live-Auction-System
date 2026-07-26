import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, X, ListChecks } from 'lucide-react';
import Card from '../../components/common/Card';
import Select from '../../components/common/Select';
import Tabs from '../../components/common/Tabs';
import Table from '../../components/common/Table';
import Avatar from '../../components/common/Avatar';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import TextArea from '../../components/common/TextArea';
import EmptyState from '../../components/common/EmptyState';
import tournamentService from '../../services/tournamentService';
import registrationService from '../../services/registrationService';
import { notifySuccess, notifyApiError } from '../../utils/toast';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { REGISTRATION_STATUS } from '../../config/constants';

const PlayerApprovals = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tournamentId = searchParams.get('tournament') || '';

  const [tournaments, setTournaments] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [status, setStatus] = useState('Pending');
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [reason, setReason] = useState('');
  const [actingId, setActingId] = useState(null);

  useEffect(() => {
    tournamentService.getAll().then(({ data }) => setTournaments(data.data));
  }, []);

  const fetchRegistrations = async () => {
    if (!tournamentId) {
      setRegistrations([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data } = await registrationService.getAll({ tournament: tournamentId, status });
      setRegistrations(data.data);
    } catch (error) {
      notifyApiError(error, 'Could not load registrations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tournamentId, status]);

  const approve = async (id) => {
    setActingId(id);
    try {
      await registrationService.approve(id);
      notifySuccess('Player approved.');
      fetchRegistrations();
    } catch (error) {
      notifyApiError(error);
    } finally {
      setActingId(null);
    }
  };

  const submitReject = async (e) => {
    e.preventDefault();
    setActingId(rejectTarget._id);
    try {
      await registrationService.reject(rejectTarget._id, reason);
      notifySuccess('Player rejected.');
      setRejectTarget(null);
      setReason('');
      fetchRegistrations();
    } catch (error) {
      notifyApiError(error);
    } finally {
      setActingId(null);
    }
  };

  const columns = [
    {
      key: 'player',
      header: 'Player',
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={r.player?.user?.name} size="sm" />
          <div>
            <p className="font-medium text-ink">{r.player?.user?.name}</p>
            <p className="text-xs text-ink-faint">{r.player?.role}</p>
          </div>
        </div>
      ),
    },
    { key: 'basePrice', header: 'Base Price', render: (r) => formatCurrency(r.player?.basePrice) },
    { key: 'experience', header: 'Experience', render: (r) => `${r.player?.experience || 0} yrs` },
    { key: 'createdAt', header: 'Requested', render: (r) => formatDate(r.createdAt) },
    {
      key: 'actions',
      header: '',
      render: (r) =>
        status === REGISTRATION_STATUS.PENDING ? (
          <div className="flex gap-1.5">
            <Button variant="primary" className="!px-3 !py-1.5 text-xs" icon={Check} loading={actingId === r._id} onClick={() => approve(r._id)}>
              Approve
            </Button>
            <Button variant="danger" className="!px-3 !py-1.5 text-xs" icon={X} onClick={() => setRejectTarget(r)}>
              Reject
            </Button>
          </div>
        ) : (
          <span className={status === 'Approved' ? 'badge-mint' : 'badge-gray'}>{status}</span>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Select
          value={tournamentId}
          onChange={(e) => setSearchParams(e.target.value ? { tournament: e.target.value } : {})}
          placeholder="Select a tournament"
          options={tournaments.map((t) => ({ value: t._id, label: t.name }))}
          className="w-64 !mb-0"
        />
        <Tabs
          tabs={[
            { value: 'Pending', label: 'Pending' },
            { value: 'Approved', label: 'Approved' },
            { value: 'Rejected', label: 'Rejected' },
          ]}
          active={status}
          onChange={setStatus}
        />
      </div>

      <Card>
        {!tournamentId ? (
          <EmptyState icon={ListChecks} title="Select a tournament" description="Choose a tournament above to review registration requests." />
        ) : (
          <Table columns={columns} data={registrations} loading={loading} emptyTitle={`No ${status.toLowerCase()} registrations`} />
        )}
      </Card>

      <Modal open={Boolean(rejectTarget)} onClose={() => setRejectTarget(null)} title="Reject registration" size="sm">
        <form onSubmit={submitReject}>
          <p className="mb-3 text-sm text-ink-soft">
            Rejecting <span className="font-semibold text-ink">{rejectTarget?.player?.user?.name}</span>'s request to join this tournament.
          </p>
          <TextArea label="Reason (optional)" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Incomplete profile information" />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" type="button" onClick={() => setRejectTarget(null)}>Cancel</Button>
            <Button variant="danger" type="submit" loading={actingId === rejectTarget?._id}>Reject player</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PlayerApprovals;
