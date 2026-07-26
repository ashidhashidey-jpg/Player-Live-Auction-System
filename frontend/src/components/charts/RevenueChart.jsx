import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import EmptyState from '../common/EmptyState';
import { TrendingUp } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

/** `soldPlayers`: [{ price, soldAt }] from an Auction document, in chronological order */
const RevenueChart = ({ soldPlayers = [] }) => {
  if (soldPlayers.length === 0) {
    return <EmptyState icon={TrendingUp} title="No sales recorded yet" />;
  }

  let cumulative = 0;
  const data = soldPlayers.map((s, i) => {
    cumulative += s.price;
    return { name: `#${i + 1}`, revenue: cumulative };
  });

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#F4F1FE" />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6B6483' }} />
        <YAxis tick={{ fontSize: 11, fill: '#6B6483' }} tickFormatter={(v) => `${v / 1000}k`} />
        <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E9E3FD' }} formatter={(v) => formatCurrency(v)} />
        <Line type="monotone" dataKey="revenue" stroke="#7C6AE6" strokeWidth={2.5} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default RevenueChart;
