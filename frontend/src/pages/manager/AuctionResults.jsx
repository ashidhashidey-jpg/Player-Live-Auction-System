import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Card from '../../components/common/Card';
import Table from '../../components/common/Table';
import Tabs from '../../components/common/Tabs';
import RevenueChart from '../../components/charts/RevenueChart';
import { PageSpinner } from '../../components/common/Skeleton';
import auctionService from '../../services/auctionService';
import { formatCurrency } from '../../utils/formatters';
import { notifyApiError } from '../../utils/toast';

const AuctionResults = () => {
  const { id } = useParams();
  const [results, setResults] = useState(null);
  const [tab, setTab] = useState('sold');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await auctionService.getResults(id);
        setResults(data.data);
      } catch (error) {
        notifyApiError(error, 'Could not load results.');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) return <PageSpinner />;
  if (!results) return null;

  const soldColumns = [
    { key: 'player', header: 'Player', render: (r) => r.registration?.player?.user?.name },
    { key: 'team', header: 'Team', render: (r) => r.team?.name },
    { key: 'price', header: 'Sold Price', render: (r) => <span className="font-mono font-semibold text-mint-600">{formatCurrency(r.price)}</span> },
  ];

  const unsoldColumns = [
    { key: 'player', header: 'Player', render: (r) => r.player?.user?.name },
    { key: 'role', header: 'Role', render: (r) => r.player?.role },
    { key: 'basePrice', header: 'Base Price', render: (r) => formatCurrency(r.player?.basePrice) },
  ];

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="mb-3 font-display font-semibold text-ink">Revenue over the auction</h3>
        <RevenueChart soldPlayers={results.soldPlayers} />
      </Card>

      <Tabs
        tabs={[
          { value: 'sold', label: 'Sold', count: results.soldPlayers.length },
          { value: 'unsold', label: 'Unsold', count: results.unsoldPlayers.length },
        ]}
        active={tab}
        onChange={setTab}
      />

      <Card>
        {tab === 'sold' ? (
          <Table columns={soldColumns} data={results.soldPlayers} emptyTitle="No players sold yet" />
        ) : (
          <Table columns={unsoldColumns} data={results.unsoldPlayers} emptyTitle="No unsold players" />
        )}
      </Card>
    </div>
  );
};

export default AuctionResults;
