import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { colors } from '../config/colors.js';

const TeamMetricsChart = ({ data }) => {
  if (!data || data.length === 0) {
    return null;
  }

  // Transform data for chart
  const chartData = data.map(team => ({
    name: team.team_name,
    'Cycle Time': team.avg_cycle_time_hours || 0,
    'Active Time': team.avg_active_time_hours || 0
  }));

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <BarChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
          <XAxis
            dataKey="name"
            tick={{ fill: colors.textSecondary, fontSize: 12 }}
            axisLine={{ stroke: colors.border }}
          />
          <YAxis
            tick={{ fill: colors.textSecondary, fontSize: 12 }}
            axisLine={{ stroke: colors.border }}
            label={{
              value: 'Hours',
              angle: -90,
              position: 'insideLeft',
              fill: colors.textSecondary,
              fontSize: 12
            }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              borderRadius: 8
            }}
            formatter={(value) => [`${value.toFixed(1)} hrs`, '']}
          />
          <Legend />
          <Bar
            dataKey="Cycle Time"
            fill={colors.primary}
            radius={[4, 4, 0, 0]}
          />
          <Bar
            dataKey="Active Time"
            fill={colors.status.IN_PROGRESS}
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TeamMetricsChart;
