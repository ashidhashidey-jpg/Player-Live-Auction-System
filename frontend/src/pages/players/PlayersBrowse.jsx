import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';
import Card from '../../components/common/Card';
import SearchBar from '../../components/common/SearchBar';
import Select from '../../components/common/Select';
import Avatar from '../../components/common/Avatar';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonCard } from '../../components/common/Skeleton';
import playerService from '../../services/playerService';
import { formatCurrency } from '../../utils/formatters';
import { PLAYING_ROLES } from '../../config/constants';
import { notifyApiError } from '../../utils/toast';
import useDebounce from '../../hooks/useDebounce';

const PlayersBrowse = () => {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { data } = await playerService.getAll(role ? { role } : undefined);
        setPlayers(data.data);
      } catch (error) {
        notifyApiError(error, 'Could not load players.');
      } finally {
        setLoading(false);
      }
    })();
  }, [role]);

  const filtered = players.filter((p) => p.user?.name?.toLowerCase().includes(debouncedSearch.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search players by name…" className="w-64" />
        <Select value={role} onChange={(e) => setRole(e.target.value)} placeholder="All roles" options={PLAYING_ROLES.map((r) => ({ value: r, label: r }))} className="w-48 !mb-0" />
      </div>

      {loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <Card><EmptyState icon={Users} title="No players found" description="Try adjusting your search or role filter." /></Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => (
          <Link key={p._id} to={`/players/${p._id}`}>
            <Card className="hover:border-primary-300 transition-colors">
              <div className="flex items-center gap-3">
                <Avatar name={p.user?.name} size="md" />
                <div>
                  <p className="font-display font-semibold text-ink">{p.user?.name}</p>
                  <p className="text-xs text-ink-faint">{p.role}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-ink-soft">Base price</span>
                <span className="font-mono font-semibold text-ink">{formatCurrency(p.basePrice)}</span>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default PlayersBrowse;
