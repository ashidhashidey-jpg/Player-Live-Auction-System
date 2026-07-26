import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import EmptyState from '../common/EmptyState';
import { PieChart as PieIcon } from 'lucide-react';

const COLORS = ['#7C6AE6', '#F472B6', '#34D399', '#FBBF24', '#9B84F1', '#F79FCD'];

/** `data` shape from backend aggregate: [{ _id: 'Batsman', count: 12 }, ...] */
const PlayerRoleChart = ({ data = [] }) => {
  const chartData = data.map((d) => ({ name: d._id || 'Unspecified', value: d.count }));

  if (chartData.length === 0) {
    return <EmptyState icon={PieIcon} title="No player data yet" />;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
          {chartData.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E9E3FD' }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default PlayerRoleChart;
