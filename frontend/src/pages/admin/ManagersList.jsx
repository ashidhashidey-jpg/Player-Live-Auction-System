import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, ShieldCheck, ShieldOff } from 'lucide-react';
import Card from '../../components/common/Card';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Input from '../../components/common/Input';
import SearchBar from '../../components/common/SearchBar';
import adminService from '../../services/adminService';
import authService from '../../services/authService';
import { validateForm, isRequired, isValidEmail, minLength } from '../../utils/validators';
import { notifySuccess, notifyApiError } from '../../utils/toast';
import { formatDate } from '../../utils/formatters';
import useDebounce from '../../hooks/useDebounce';

const emptyForm = { name: '', email: '', phone: '', password: '' };

const ManagersList = () => {
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchManagers = async () => {
    setLoading(true);
    try {
      const { data } = await adminService.getManagers();
      setManagers(data.data);
    } catch (error) {
      notifyApiError(error, 'Could not load managers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchManagers();
  }, []);

  const filtered = managers.filter(
    (m) =>
      m.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      m.email.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  const handleCreate = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm(form, {
      name: [[isRequired, 'Name is required']],
      email: [[isRequired, 'Email is required'], [isValidEmail, 'Enter a valid email']],
      password: [[isRequired, 'Password is required'], [(v) => minLength(v, 6), 'Minimum 6 characters']],
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    setSaving(true);
    try {
      await authService.createManager(form);
      notifySuccess('Auction Manager created successfully.');
      setModalOpen(false);
      setForm(emptyForm);
      fetchManagers();
    } catch (error) {
      notifyApiError(error, 'Could not create the manager.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (manager) => {
    try {
      await adminService.updateManager(manager._id, { isActive: !manager.isActive });
      notifySuccess(`Manager ${manager.isActive ? 'deactivated' : 'activated'}.`);
      fetchManagers();
    } catch (error) {
      notifyApiError(error);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await adminService.deleteManager(deleteTarget._id);
      notifySuccess('Manager deleted.');
      setDeleteTarget(null);
      fetchManagers();
    } catch (error) {
      notifyApiError(error);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    { key: 'phone', header: 'Phone', render: (r) => r.phone || '—' },
    {
      key: 'isActive',
      header: 'Status',
      render: (r) => <span className={r.isActive ? 'badge-mint' : 'badge-gray'}>{r.isActive ? 'Active' : 'Inactive'}</span>,
    },
    { key: 'createdAt', header: 'Created', render: (r) => formatDate(r.createdAt) },
    {
      key: 'actions',
      header: '',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button onClick={() => toggleActive(r)} className="rounded-lg p-2 text-ink-soft hover:bg-primary-50" title={r.isActive ? 'Deactivate' : 'Activate'}>
            {r.isActive ? <ShieldOff className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
          </button>
          <button onClick={() => setDeleteTarget(r)} className="rounded-lg p-2 text-pink-500 hover:bg-pink-50" title="Delete">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search managers…" className="w-64" />
        <Button variant="primary" icon={Plus} onClick={() => setModalOpen(true)}>
          Add Auction Manager
        </Button>
      </div>

      <Card>
        <Table columns={columns} data={filtered} loading={loading} emptyTitle="No auction managers yet" emptyDescription="Create your first manager to get started." />
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Auction Manager">
        <form onSubmit={handleCreate}>
          <Input label="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
          <Input label="Phone (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Temporary password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" loading={saving}>Create manager</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this manager?"
        description={`This will permanently remove ${deleteTarget?.name}'s account. This action cannot be undone.`}
        confirmLabel="Delete manager"
      />
    </div>
  );
};

export default ManagersList;
