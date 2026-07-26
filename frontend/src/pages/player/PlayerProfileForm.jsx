import { useEffect, useState } from 'react';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import TextArea from '../../components/common/TextArea';
import Button from '../../components/common/Button';
import FileUpload from '../../components/common/FileUpload';
import { Skeleton } from '../../components/common/Skeleton';
import playerService from '../../services/playerService';
import { validateForm, isRequired } from '../../utils/validators';
import { notifySuccess, notifyApiError } from '../../utils/toast';
import { BATTING_STYLES, PLAYING_ROLES, resolveFileUrl } from '../../config/constants';

const PlayerProfileForm = () => {
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [certFiles, setCertFiles] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await playerService.getMyProfile();
        const p = data.data;
        setForm({
          age: p.age || '',
          role: p.role === 'Unspecified' ? '' : p.role,
          battingStyle: p.battingStyle || 'Not Applicable',
          bowlingStyle: p.bowlingStyle || '',
          experience: p.experience || 0,
          country: p.country || '',
          state: p.state || '',
          basePrice: p.basePrice || '',
          achievements: (p.achievements || []).join('\n'),
          photo: p.photo,
        });
      } catch {
        setForm({ age: '', role: '', battingStyle: 'Not Applicable', bowlingStyle: '', experience: 0, country: '', state: '', basePrice: '', achievements: '' });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm(form, {
      role: [[isRequired, 'Playing role is required']],
      basePrice: [[isRequired, 'Base price is required']],
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (key === 'achievements') {
        value.split('\n').filter(Boolean).forEach((a) => formData.append('achievements', a));
      } else if (key !== 'photo' && value !== '') {
        formData.append(key, value);
      }
    });
    if (photoFile) formData.append('photo', photoFile);
    if (certFiles) certFiles.forEach((f) => formData.append('certificates', f));

    setSaving(true);
    try {
      await playerService.upsertMyProfile(formData);
      notifySuccess('Profile saved successfully.');
    } catch (error) {
      notifyApiError(error, 'Could not save your profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return (
      <Card className="space-y-3">
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </Card>
    );
  }

  return (
    <Card>
      <h3 className="mb-4 font-display font-semibold text-ink">Auction profile</h3>
      <form onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Playing role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Select role" options={PLAYING_ROLES.map((r) => ({ value: r, label: r }))} error={errors.role} />
          <Input label="Age" type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
          <Select label="Batting style" value={form.battingStyle} onChange={(e) => setForm({ ...form, battingStyle: e.target.value })} options={BATTING_STYLES.map((s) => ({ value: s, label: s }))} />
          <Input label="Bowling style" value={form.bowlingStyle} onChange={(e) => setForm({ ...form, bowlingStyle: e.target.value })} placeholder="e.g. Right-arm fast" />
          <Input label="Experience (years)" type="number" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} />
          <Input label="Base price (₹)" type="number" value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: e.target.value })} error={errors.basePrice} />
          <Input label="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          <Input label="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
        </div>

        <TextArea
          label="Achievements (one per line)"
          rows={3}
          value={form.achievements}
          onChange={(e) => setForm({ ...form, achievements: e.target.value })}
          placeholder={'Man of the Match — 2024 Finals\nTop scorer — District League'}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FileUpload label="Profile photo" value={resolveFileUrl(form.photo)} onChange={setPhotoFile} hint="Square image works best" />
          <FileUpload label="Certificates (optional)" multiple onChange={setCertFiles} hint="Up to 5 files" />
        </div>

        <Button type="submit" variant="primary" loading={saving}>Save profile</Button>
      </form>
    </Card>
  );
};

export default PlayerProfileForm;
