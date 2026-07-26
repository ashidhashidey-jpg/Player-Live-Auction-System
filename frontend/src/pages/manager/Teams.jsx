import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, Users as UsersIcon } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import FileUpload from '../../components/common/FileUpload';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import Avatar from '../../components/common/Avatar';
import { SkeletonCard } from '../../components/common/Skeleton';
import tournamentService from '../../services/tournamentService';
import teamService from '../../services/teamService';
import { validateForm, isRequired } from '../../utils/validators';
import { notifySuccess, notifyApiError } from '../../utils/toast';
import { formatCurrency } from '../../utils/formatters';
import { resolveFileUrl } from '../../config/constants';

const emptyForm = { name: '', owner: '', coach: '', budget: '', logo: null };

const Teams = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tournamentId = searchParams.get('tournament') || '';

  const [tournaments, setTournaments] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    tournamentService.getAll().then(({ data }) => setTournaments(data.data));
  }, []);

  const fetchTeams = async () => {
    setLoading(true);
    try {
      const { data } = await teamService.getAll(tournamentId ? { tournament: tournamentId } : undefined);
      setTeams(data.data);
    } catch (error) {
      notifyApiError(error, 'Could not load teams.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tournamentId]);

  const openCreate = () => {
    if (!tournamentId) return notifyApiError({ message: 'Select a tournament first.' });
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (team) => {
    setEditing(team);
    setForm({ name: team.name, owner: team.owner || '', coach: team.coach || '', budget: team.budget, logo: null });
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm(form, {
      name: [[isRequired, 'Team name is required']],
      budget: [[isRequired, 'Budget is required']],
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('owner', form.owner);
    formData.append('coach', form.coach);
    formData.append('budget', form.budget);
    if (!editing) formData.append('tournament', tournamentId);
    if (form.logo) formData.append('logo', form.logo);

    setSaving(true);
    try {
      if (editing) {
        await teamService.update(editing._id, formData);
        notifySuccess('Team updated.');
      } else {
        await teamService.create(formData);
        notifySuccess('Team created.');
      }
      setModalOpen(false);
      fetchTeams();
    } catch (error) {
      notifyApiError(error, 'Could not save the team.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await teamService.remove(deleteTarget._id);
      notifySuccess('Team deleted.');
      setDeleteTarget(null);
      fetchTeams();
    } catch (error) {
      notifyApiError(error, 'Teams with assigned players cannot be deleted.');
    } finally {
      setDeleting(false);
    }
  };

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
        <Button variant="primary" icon={Plus} onClick={openCreate} disabled={!tournamentId}>New Team</Button>
      </div>

      {!tournamentId && (
        <Card><EmptyState icon={UsersIcon} title="Select a tournament" description="Choose a tournament above to view and manage its teams." /></Card>
      )}

      {tournamentId && loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {tournamentId && !loading && teams.length === 0 && (
        <Card><EmptyState icon={UsersIcon} title="No teams yet" description="Add teams and assign each one a budget before starting the auction." /></Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {teams.map((team) => (
          <Card key={team._id} accent="card-accent--manager">
            <div className="flex items-center gap-3">
              <Avatar src={resolveFileUrl(team.logo)} name={team.name} />
              <div>
                <p className="font-display font-semibold text-ink">{team.name}</p>
                <p className="text-xs text-ink-faint">{team.owner || 'No owner set'}</p>
              </div>
            </div>
            <div className="mt-4 space-y-1 text-sm">
              <div className="flex justify-between"><span className="text-ink-soft">Budget</span><span className="font-mono">{formatCurrency(team.budget)}</span></div>
              <div className="flex justify-between"><span className="text-ink-soft">Remaining</span><span className="font-mono font-semibold text-mint-600">{formatCurrency(team.remainingBudget)}</span></div>
              <div className="flex justify-between"><span className="text-ink-soft">Players</span><span>{team.players?.length || 0}</span></div>
            </div>
            <div className="mt-4 flex gap-1">
              <button onClick={() => openEdit(team)} className="rounded-lg p-2 text-ink-soft hover:bg-primary-50"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => setDeleteTarget(team)} className="rounded-lg p-2 text-pink-500 hover:bg-pink-50"><Trash2 className="h-4 w-4" /></button>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Team' : 'New Team'}>
        <form onSubmit={handleSubmit}>
          <Input label="Team name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
          <Input label="Owner" value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })} />
          <Input label="Coach" value={form.coach} onChange={(e) => setForm({ ...form, coach: e.target.value })} />
          <Input label="Budget (₹)" type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} error={errors.budget} />
          <FileUpload label="Team logo" value={editing?.logo ? resolveFileUrl(editing.logo) : null} onChange={(file) => setForm({ ...form, logo: file })} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" loading={saving}>{editing ? 'Save changes' : 'Create team'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this team?"
        description={`"${deleteTarget?.name}" will be permanently removed. Teams with players already assigned cannot be deleted.`}
      />
    </div>
  );
};

export default Teams;
