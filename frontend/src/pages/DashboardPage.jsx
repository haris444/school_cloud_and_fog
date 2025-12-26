import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchTeams, fetchMyTasks, fetchMetrics } from '../services/api.js';
import { colors } from '../config/colors.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import TeamMetricsChart from '../components/TeamMetricsChart.jsx';
import ThroughputChart from '../components/ThroughputChart.jsx';
import AssigneeMetricsChart from '../components/AssigneeMetricsChart.jsx';

const DashboardPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [metricsError, setMetricsError] = useState(null);
  const [stats, setStats] = useState({
    teamsCount: 0,
    todoCount: 0,
    inProgressCount: 0,
    doneCount: 0,
    overdueCount: 0
  });
  const [metrics, setMetrics] = useState({
    team_metrics: [],
    assignee_metrics: [],
    throughput_trend: [],
    period_days: 30
  });
  const [lastRefresh, setLastRefresh] = useState(null);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch teams and tasks in parallel
        const [teamsData, tasksData] = await Promise.all([
          fetchTeams(),
          fetchMyTasks()
        ]);

        // Calculate statistics
        const teams = Array.isArray(teamsData) ? teamsData : teamsData?.teams || [];
        const tasks = Array.isArray(tasksData) ? tasksData : tasksData?.tasks || [];

        const now = new Date();
        let overdueCount = 0;
        let todoCount = 0;
        let inProgressCount = 0;
        let doneCount = 0;

        tasks.forEach(task => {
          // Count by status
          if (task.status === 'TODO') todoCount++;
          else if (task.status === 'IN_PROGRESS') inProgressCount++;
          else if (task.status === 'DONE') doneCount++;

          // Count overdue tasks (not done and past due date)
          if (task.status !== 'DONE' && task.due_date) {
            const dueDate = new Date(task.due_date);
            if (dueDate < now) {
              overdueCount++;
            }
          }
        });

        setStats({
          teamsCount: teams.length,
          todoCount,
          inProgressCount,
          doneCount,
          overdueCount
        });
      } catch (err) {
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    const loadMetrics = async () => {
      try {
        setMetricsLoading(true);
        setMetricsError(null);
        const metricsData = await fetchMetrics({ days: 30 });
        setMetrics(metricsData);
        setLastRefresh(new Date());
      } catch (err) {
        setMetricsError(err.message || 'Failed to load metrics');
      } finally {
        setMetricsLoading(false);
      }
    };

    loadDashboardData();
    loadMetrics();

    // Auto-refresh metrics every 5 minutes (300000ms)
    const refreshInterval = setInterval(() => {
      loadMetrics();
    }, 300000);

    // Cleanup interval on component unmount
    return () => {
      clearInterval(refreshInterval);
    };
  }, []);

  // Styles
  const containerStyle = {
    padding: '24px',
    maxWidth: '1200px',
    margin: '0 auto'
  };

  const welcomeStyle = {
    fontSize: '28px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '32px'
  };

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px'
  };

  const cardStyle = (accentColor) => ({
    backgroundColor: colors.surface,
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    borderLeft: `4px solid ${accentColor}`,
    transition: 'transform 0.2s ease, box-shadow 0.2s ease'
  });

  const cardLabelStyle = {
    fontSize: '14px',
    color: colors.textSecondary,
    marginBottom: '8px',
    fontWeight: 500
  };

  const cardCountStyle = (accentColor) => ({
    fontSize: '36px',
    fontWeight: 700,
    color: accentColor
  });

  const sectionStyle = {
    marginTop: '40px'
  };

  const sectionHeaderStyle = {
    fontSize: '20px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '20px'
  };

  const chartContainerStyle = {
    backgroundColor: colors.surface,
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    marginBottom: '24px'
  };

  const chartsGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '24px'
  };

  const noDataStyle = {
    padding: '40px',
    textAlign: 'center',
    color: colors.textSecondary,
    backgroundColor: colors.surface,
    borderRadius: '12px'
  };

  const refreshIndicatorStyle = {
    fontSize: '12px',
    color: colors.textSecondary,
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  };

  const formatLastRefresh = (date) => {
    if (!date) return '';
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div style={containerStyle}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <h1 style={welcomeStyle}>
        Welcome back, {user?.full_name || user?.username || 'User'}!
      </h1>

      {error && (
        <ErrorMessage
          message={error}
          onDismiss={() => setError(null)}
        />
      )}

      <div style={gridStyle}>
        {/* Teams Card */}
        <div style={cardStyle(colors.primary)}>
          <div style={cardLabelStyle}>Total Teams</div>
          <div style={cardCountStyle(colors.primary)}>{stats.teamsCount}</div>
        </div>

        {/* TODO Tasks Card */}
        <div style={cardStyle(colors.status.TODO)}>
          <div style={cardLabelStyle}>To Do</div>
          <div style={cardCountStyle(colors.status.TODO)}>{stats.todoCount}</div>
        </div>

        {/* In Progress Tasks Card */}
        <div style={cardStyle(colors.status.IN_PROGRESS)}>
          <div style={cardLabelStyle}>In Progress</div>
          <div style={cardCountStyle(colors.status.IN_PROGRESS)}>{stats.inProgressCount}</div>
        </div>

        {/* Done Tasks Card */}
        <div style={cardStyle(colors.status.DONE)}>
          <div style={cardLabelStyle}>Done</div>
          <div style={cardCountStyle(colors.status.DONE)}>{stats.doneCount}</div>
        </div>

        {/* Overdue Tasks Card */}
        <div style={cardStyle(colors.overdue)}>
          <div style={cardLabelStyle}>Overdue</div>
          <div style={cardCountStyle(colors.overdue)}>{stats.overdueCount}</div>
        </div>
      </div>

      {/* Team Performance Metrics Section */}
      <div style={sectionStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ ...sectionHeaderStyle, marginBottom: 0 }}>Team Performance Metrics</h2>
          {lastRefresh && (
            <div style={refreshIndicatorStyle}>
              <span>Last updated: {formatLastRefresh(lastRefresh)}</span>
              <span style={{ color: colors.textSecondary, opacity: 0.6 }}>(auto-refresh every 5 min)</span>
            </div>
          )}
        </div>

        {metricsError && (
          <ErrorMessage
            message={metricsError}
            onDismiss={() => setMetricsError(null)}
          />
        )}

        {metricsLoading ? (
          <div style={chartContainerStyle}>
            <LoadingSpinner />
          </div>
        ) : metrics.team_metrics?.length === 0 && metrics.throughput_trend?.length === 0 ? (
          <div style={noDataStyle}>
            No metrics data available. Complete some tasks to see performance metrics.
          </div>
        ) : (
          <div style={chartsGridStyle}>
            {/* Team Average Times Chart */}
            <div style={chartContainerStyle}>
              <h3 style={{ ...sectionHeaderStyle, fontSize: '16px', marginBottom: '16px' }}>
                Average Cycle & Active Time by Team
              </h3>
              {metrics.team_metrics?.length > 0 ? (
                <TeamMetricsChart data={metrics.team_metrics} />
              ) : (
                <div style={{ ...noDataStyle, padding: '20px' }}>
                  No team metrics available
                </div>
              )}
            </div>

            {/* Throughput Trend Chart */}
            <div style={chartContainerStyle}>
              <h3 style={{ ...sectionHeaderStyle, fontSize: '16px', marginBottom: '16px' }}>
                Task Completion Trend (Last {metrics.period_days} Days)
              </h3>
              {metrics.throughput_trend?.length > 0 ? (
                <ThroughputChart data={metrics.throughput_trend} />
              ) : (
                <div style={{ ...noDataStyle, padding: '20px' }}>
                  No throughput data available
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Individual Assignee Metrics Section */}
      {!metricsLoading && metrics.assignee_metrics?.length > 0 && (
        <div style={sectionStyle}>
          <h2 style={sectionHeaderStyle}>Individual Performance Metrics</h2>
          <div style={chartContainerStyle}>
            <h3 style={{ ...sectionHeaderStyle, fontSize: '16px', marginBottom: '16px' }}>
              Average Cycle & Active Time by Team Member
            </h3>
            <AssigneeMetricsChart data={metrics.assignee_metrics} />
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
