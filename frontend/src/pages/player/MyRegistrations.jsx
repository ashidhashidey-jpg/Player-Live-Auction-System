import { useEffect, useState } from 'react';
import Card from '../../components/common/Card';
import Table from '../../components/common/Table';
import registrationService from '../../services/registrationService';
import { formatDate } from '../../utils/formatters';
import { notifyApiError } from '../../utils/toast';

const MyRegistrations = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await registrationService.getMine();
        setRegistrations(data.data);
      } catch (error) {
        notifyApiError(error, 'Could not load your registrations.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const columns = [
    { key: 'tournament', header: 'Tournament', render: (r) => r.tournament?.name },
    { key: 'venue', header: 'Venue', render: (r) => r.tournament?.venue || '—' },
    { key: 'startDate', header: 'Start Date', render: (r) => formatDate(r.tournament?.startDate) },
    { key: 'status', header: 'Status', render: (r) => (
      <span className={r.status === 'Approved' ? 'badge-mint' : r.status === 'Rejected' ? 'badge-gray' : 'badge-amber'}>{r.status}</span>
    ) },
    { key: 'rejectionReason', header: 'Note', render: (r) => r.rejectionReason || '—' },
  ];

  return (
    <Card>
      <h2 className="mb-4 font-display text-lg font-semibold text-ink">My tournament registrations</h2>
      <Table columns={columns} data={registrations} loading={loading} emptyTitle="You haven't registered for any tournaments" />
    </Card>
  );
};

export default MyRegistrations;
