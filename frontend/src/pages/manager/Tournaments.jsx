import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, ArrowRight } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import TextArea from '../../components/common/TextArea';
import Select from '../../components/common/Select';
import FileUpload from '../../components/common/FileUpload';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonCard } from '../../components/common/Skeleton';
import tournamentService from '../../services/tournamentService';
import { validateForm, isRequired } from '../../utils/validators';
import { notifySuccess, notifyApiError } from '../../utils/toast';
import { formatDate } from '../../utils/formatters';
import { TOURNAMENT_STATUS, TOURNAMENT_STATUS_COLORS, resolveFileUrl as resolveFile } from '../../config/constants';
import { Trophy } from 'lucide-react';

const emptyForm = { name: '', description: '', venue: '', startDate: '', endDate: '', registrationDeadline: '', logo: null };

const Tournaments = () => {
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTournaments = async () => {
    setLoading(true);
    try {
      const { data } = await tournamentService.getAll();
      setTournaments(data.data);
    } catch (error) {
      notifyApiError(error, 'Could not load tournaments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTournaments();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditing(t);
    setForm({
      name: t.name,
      description: t.description || '',
      venue: t.venue || '',
      startDate: t.startDate?.slice(0, 10),
      endDate: t.endDate?.slice(0, 10),
      registrationDeadline: t.registrationDeadline?.slice(0, 10) || '',
      logo: null,
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm(form, {
      name: [[isRequired, 'Tournament name is required']],
      startDate: [[isRequired, 'Start date is required']],
      endDate: [[isRequired, 'End date is required']],
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== null && value !== '') formData.append(key, value);
    });

    setSaving(true);
    try {
      if (editing) {
        await tournamentService.update(editing._id, formData);
        notifySuccess('Tournament updated.');
      } else {
        await tournamentService.create(formData);
        notifySuccess('Tournament created.');
      }
      setModalOpen(false);
      fetchTournaments();
    } catch (error) {
      notifyApiError(error, 'Could not save the tournament.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await tournamentService.remove(deleteTarget._id);
      notifySuccess('Tournament deleted.');
      setDeleteTarget(null);
      fetchTournaments();
    } catch (error) {
      notifyApiError(error);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-ink">Tournaments</h2>
        <Button variant="primary" icon={Plus} onClick={openCreate}>New Tournament</Button>
      </div>

      {loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {!loading && tournaments.length === 0 && (
        <Card><EmptyState icon={Trophy} title="No tournaments yet" description="Create your first tournament to start approving players and running auctions." /></Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tournaments.map((t) => (
          <Card key={t._id} accent="card-accent--manager" className="flex flex-col">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                {t.logo ? (
                  <img src={resolveFile(t.logo)} alt="" className="h-10 w-10 rounded-lg object-cover" />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary-500"><Trophy className="h-5 w-5" /></div>
                )}
                <div>
                  <p className="font-display font-semibold text-ink">{t.name}</p>
                  <p className="text-xs text-ink-faint">{t.venue || 'Venue TBD'}</p>
                </div>
              </div>
              <span className={TOURNAMENT_STATUS_COLORS[t.status]}>{t.status}</span>
            </div>
            <p className="mt-3 text-xs text-ink-soft">
              {formatDate(t.startDate)} – {formatDate(t.endDate)}
            </p>
            <div className="mt-4 flex items-center justify-between">
              <div className="flex gap-1">
                <button onClick={() => openEdit(t)} className="rounded-lg p-2 text-ink-soft hover:bg-primary-50"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => setDeleteTarget(t)} className="rounded-lg p-2 text-pink-500 hover:bg-pink-50"><Trash2 className="h-4 w-4" /></button>
              </div>
              <Link to={`/manager/tournaments/${t._id}`} className="flex items-center gap-1 text-sm font-semibold text-primary-600 hover:underline">
                Manage <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Tournament' : 'New Tournament'} size="lg">
        <form onSubmit={handleSubmit}>
          <Input label="Tournament name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
          <TextArea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Input label="Venue" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start date" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} error={errors.startDate} />
            <Input label="End date" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} error={errors.endDate} />
          </div>
          <Input label="Registration deadline (optional)" type="date" value={form.registrationDeadline} onChange={(e) => setForm({ ...form, registrationDeadline: e.target.value })} />
          <FileUpload label="Tournament logo" value={editing?.logo ? resolveFile(editing.logo) : null} onChange={(file) => setForm({ ...form, logo: file })} hint="PNG or JPG, up to 5MB" />
          {editing && (
            <Select
              label="Status"
              value={form.status || editing.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={Object.values(TOURNAMENT_STATUS).map((s) => ({ value: s, label: s }))}
            />
          )}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" loading={saving}>{editing ? 'Save changes' : 'Create tournament'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this tournament?"
        description={`"${deleteTarget?.name}" and its association with teams will be removed. This cannot be undone.`}
      />
    </div>
  );
};

export default Tournaments;
