import { useEffect, useState } from 'react';
import Card from '../../components/common/Card';
import Table from '../../components/common/Table';
import Pagination from '../../components/common/Pagination';
import adminService from '../../services/adminService';
import { formatDateTime } from '../../utils/formatters';
import { notifyApiError } from '../../utils/toast';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);

  const fetchLogs = async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await adminService.getAuditLogs({ page, limit: 20 });
      setLogs(data?.data?.logs || []);
setPagination(
    data?.data?.pagination || {
        page:1,
        pages:1
    }
);
      setPagination(data.data.pagination);
    } catch (error) {
      notifyApiError(error, 'Could not load audit logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(1);
  }, []);

  const columns = [
    { key: 'action', header: 'Action', render: (r) => <span className="badge-violet">{r.action.replace(/_/g, ' ')}</span> },
    { key: 'actor', header: 'Performed by', render: (r) => r.actor?.name || '—' },
    { key: 'entityType', header: 'Entity' },
    { key: 'createdAt', header: 'When', render: (r) => formatDateTime(r.createdAt) },
    {
  key: 'details',
  header: 'Details',
  render: (r) => (
    <span className="text-xs text-ink-faint">
      {r.details
        ? JSON.stringify(r.details).slice(0, 60)
        : '—'}
    </span>
  ),
},
  ];

  return (
    <Card>
      <h2 className="mb-4 font-display text-lg font-semibold text-ink">Audit trail</h2>
      <Table columns={columns} data={logs} loading={loading} emptyTitle="No audit logs recorded yet" />
      <Pagination page={pagination.page} totalPages={pagination.pages} onPageChange={fetchLogs} />
    </Card>
  );
};

export default AuditLogs;
