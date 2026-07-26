import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gavel } from 'lucide-react';
import Card from '../../components/common/Card';
import Select from '../../components/common/Select';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import tournamentService from '../../services/tournamentService';
import auctionService from '../../services/auctionService';
import { validateForm, isRequired } from '../../utils/validators';
import { notifySuccess, notifyApiError } from '../../utils/toast';

const CreateAuction = () => {
  const navigate = useNavigate();
  const [tournaments, setTournaments] = useState([]);
  const [form, setForm] = useState({ tournament: '', name: '', bidTimerSeconds: 30 });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    tournamentService.getAll({ status: 'RegistrationClosed' }).then(({ data }) => setTournaments(data.data));
    // Also fetch open ones — managers may run the auction while registration is technically still marked open
    tournamentService.getAll().then(({ data }) => setTournaments(data.data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm(form, { tournament: [[isRequired, 'Select a tournament']] });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    setLoading(true);
    try {
      const { data } = await auctionService.create(form);
      notifySuccess('Auction created. Ready to start!');
      navigate(`/manager/auctions/${data.data._id}/live`);
    } catch (error) {
      notifyApiError(error, 'Could not create the auction. Make sure the tournament has approved players.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg">
      <Card accent="card-accent--manager">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-50 text-pink-500">
            <Gavel className="h-5 w-5" />
          </div>
          <h2 className="font-display text-lg font-semibold text-ink">Create a new auction</h2>
        </div>

        <form onSubmit={handleSubmit}>
          <Select
            label="Tournament"
            value={form.tournament}
            onChange={(e) => setForm({ ...form, tournament: e.target.value })}
            placeholder="Select a tournament with approved players"
            options={tournaments.map((t) => ({ value: t._id, label: t.name }))}
            error={errors.tournament}
          />
          <Input label="Auction name (optional)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. IPL 2027 Auction" />
          <Input
            label="Bid timer (seconds)"
            type="number"
            min={5}
            max={300}
            value={form.bidTimerSeconds}
            onChange={(e) => setForm({ ...form, bidTimerSeconds: Number(e.target.value) })}
          />
          <Button type="submit" variant="primary" className="w-full" loading={loading}>
            Create auction
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default CreateAuction;
