import { useEffect, useState } from 'react';
import Card from '../../components/common/Card';
import Table from '../../components/common/Table';
import Select from '../../components/common/Select';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import Avatar from '../../components/common/Avatar';
import adminService from '../../services/adminService';
import { roleLabel } from '../../utils/roleUtils';
import { formatDate } from '../../utils/formatters';
import { notifyApiError } from '../../utils/toast';
import useDebounce from '../../hooks/useDebounce';
import { ROLES } from '../../config/constants';

const UsersList = () => {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await adminService.getUsers({ role: role || undefined, page, limit: 10 });
      setUsers(data.data.users);
      setPagination(data.data.pagination);
    } catch (error) {
      notifyApiError(error, 'Could not load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  const columns = [
    {
      key: 'name',
      header: 'User',
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={r.name} size="sm" />
          <div>
            <p className="font-medium text-ink">{r.name}</p>
            <p className="text-xs text-ink-faint">{r.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'role', header: 'Role', render: (r) => <span className="badge-violet">{roleLabel(r.role)}</span> },
    {
      key: 'isActive',
      header: 'Status',
      render: (r) => <span className={r.isActive ? 'badge-mint' : 'badge-gray'}>{r.isActive ? 'Active' : 'Inactive'}</span>,
    },
    { key: 'createdAt', header: 'Joined', render: (r) => formatDate(r.createdAt) },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search users…" className="w-64" />
        <Select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="All roles"
          options={[
            { value: ROLES.ADMIN, label: 'Administrator' },
            { value: ROLES.MANAGER, label: 'Auction Manager' },
            { value: ROLES.PLAYER, label: 'Player' },
          ]}
          className="w-52 !mb-0"
        />
      </div>

      <Card>
        <Table columns={columns} data={filtered} loading={loading} emptyTitle="No users found" />
        <Pagination page={pagination.page} totalPages={pagination.pages} onPageChange={fetchUsers} />
      </Card>
    </div>
  );
};

export default UsersList;
