import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import EmptyState from '../common/EmptyState';
import { BarChart3 } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

/** `teams`: [{ name, budget, remainingBudget }] */
const BudgetChart = ({ teams = [] }) => {
  if (teams.length === 0) {
    return <EmptyState icon={BarChart3} title="No teams yet" />;
  }

  const data = teams.map((t) => ({
    name: t.name,
    spent: t.budget - t.remainingBudget,
    remaining: t.remainingBudget,
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#F4F1FE" />
        <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6B6483' }} />
        <YAxis tick={{ fontSize: 11, fill: '#6B6483' }} tickFormatter={(v) => `${v / 1000}k`} />
        <Tooltip
          contentStyle={{ borderRadius: 12, border: '1px solid #E9E3FD' }}
          formatter={(value) => formatCurrency(value)}
        />
        <Bar dataKey="spent" stackId="a" fill="#F472B6" radius={[6, 6, 0, 0]} name="Spent" />
        <Bar dataKey="remaining" stackId="a" fill="#A6F4D6" radius={[6, 6, 0, 0]} name="Remaining" />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default BudgetChart;
