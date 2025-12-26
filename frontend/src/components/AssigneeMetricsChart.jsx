import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { colors } from '../config/colors.js';

const AssigneeMetricsChart = ({ data }) => {
  if (!data || data.length === 0) {
    return null;
  }

  // Transform data for chart - show user name with task count
  const chartData = data.map(assignee => ({
    name: assignee.user_name || `User ${assignee.user_id}`,
    'Cycle Time': assignee.avg_cycle_time_hours || 0,
    'Active Time': assignee.avg_active_time_hours || 0,
    tasks: assignee.completed_count
  }));

  // Sort by completed count descending
  chartData.sort((a, b) => b.tasks - a.tasks);

  // Limit to top 10 assignees for readability
  const displayData = chartData.slice(0, 10);

  return (
    <div style={{ width: '100%', height: 350 }}>
      <ResponsiveContainer>
        <BarChart
          data={displayData}
          margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
          <XAxis
            dataKey="name"
            tick={{ fill: colors.textSecondary, fontSize: 11 }}
            axisLine={{ stroke: colors.border }}
            angle={-45}
            textAnchor="end"
            interval={0}
            height={80}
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
            formatter={(value, name, props) => {
              const suffix = name === 'Tasks' ? '' : ' hrs';
              return [`${value.toFixed(1)}${suffix}`, name];
            }}
            labelFormatter={(label, payload) => {
              if (payload && payload[0]) {
                return `${label} (${payload[0].payload.tasks} tasks)`;
              }
              return label;
            }}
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

export default AssigneeMetricsChart;
