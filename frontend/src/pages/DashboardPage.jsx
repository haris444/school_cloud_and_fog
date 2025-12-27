import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchTeams, fetchMyTasks, fetchMetrics } from '../services/api.js';
import { colors } from '../config/colors.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import TeamMetricsChart from '../components/TeamMetricsChart.jsx';
import ThroughputChart from '../components/ThroughputChart.jsx';
import AssigneeMetricsChart from '../components/AssigneeMetricsChart.jsx';
import PeriodDropdown from '../components/PeriodDropdown.jsx';

const DashboardPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    teamsCount: 0,
    todoCount: 0,
    inProgressCount: 0,
    doneCount: 0,
    overdueCount: 0
  });

  // Independent periods for each chart
  const [teamPeriod, setTeamPeriod] = useState(30);
  const [throughputPeriod, setThroughputPeriod] = useState(30);
  const [assigneePeriod, setAssigneePeriod] = useState(30);

  // Separate loading/data states for each chart
  const [teamMetrics, setTeamMetrics] = useState({ data: [], loading: true, error: null });
  const [throughputMetrics, setThroughputMetrics] = useState({ data: [], loading: true, error: null });
  const [assigneeMetrics, setAssigneeMetrics] = useState({ data: [], loading: true, error: null });

  const [lastRefresh, setLastRefresh] = useState(null);

  // Load dashboard stats (teams count, task counts)
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [teamsData, tasksData] = await Promise.all([
          fetchTeams(),
          fetchMyTasks()
        ]);

        const teams = Array.isArray(teamsData) ? teamsData : teamsData?.teams || [];
        const tasks = Array.isArray(tasksData) ? tasksData : tasksData?.tasks || [];

        const now = new Date();
        let overdueCount = 0;
        let todoCount = 0;
        let inProgressCount = 0;
        let doneCount = 0;

        tasks.forEach(task => {
          if (task.status === 'TODO') todoCount++;
          else if (task.status === 'IN_PROGRESS') inProgressCount++;
          else if (task.status === 'DONE') doneCount++;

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

    loadDashboardData();
  }, []);

  // Fetch metrics for a specific period
  const loadMetricsForPeriod = useCallback(async (days) => {
    try {
      const data = await fetchMetrics({ days });
      return data;
    } catch (err) {
      throw err;
    }
  }, []);

  // Load team metrics when period changes
  useEffect(() => {
    const loadTeamMetrics = async () => {
      setTeamMetrics(prev => ({ ...prev, loading: true, error: null }));
      try {
        const data = await loadMetricsForPeriod(teamPeriod);
        setTeamMetrics({ data: data.team_metrics || [], loading: false, error: null });
        setLastRefresh(new Date());
      } catch (err) {
        setTeamMetrics(prev => ({ ...prev, loading: false, error: err.message }));
      }
    };
    loadTeamMetrics();
  }, [teamPeriod, loadMetricsForPeriod]);

  // Load throughput metrics when period changes
  useEffect(() => {
    const loadThroughputMetrics = async () => {
      setThroughputMetrics(prev => ({ ...prev, loading: true, error: null }));
      try {
        const data = await loadMetricsForPeriod(throughputPeriod);
        setThroughputMetrics({ data: data.throughput_trend || [], loading: false, error: null });
        setLastRefresh(new Date());
      } catch (err) {
        setThroughputMetrics(prev => ({ ...prev, loading: false, error: err.message }));
      }
    };
    loadThroughputMetrics();
  }, [throughputPeriod, loadMetricsForPeriod]);

  // Load assignee metrics when period changes
  useEffect(() => {
    const loadAssigneeMetrics = async () => {
      setAssigneeMetrics(prev => ({ ...prev, loading: true, error: null }));
      try {
        const data = await loadMetricsForPeriod(assigneePeriod);
        setAssigneeMetrics({ data: data.assignee_metrics || [], loading: false, error: null });
        setLastRefresh(new Date());
      } catch (err) {
        setAssigneeMetrics(prev => ({ ...prev, loading: false, error: err.message }));
      }
    };
    loadAssigneeMetrics();
  }, [assigneePeriod, loadMetricsForPeriod]);

  // Styles
  const containerStyle = {
    padding: '24px',
    maxWidth: '1200px',
    margin: '0 auto'
  };

  const welcomeStyle = {
    fontSize: '28px',
    fontWeight: 600,
    color: colors.textHeading,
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
    color: colors.textHeading,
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

  const chartHeaderStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    flexWrap: 'wrap',
    gap: '12px'
  };

  const chartTitleStyle = {
    ...sectionHeaderStyle,
    fontSize: '16px',
    marginBottom: 0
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

  const allChartsEmpty = teamMetrics.data.length === 0 &&
                          throughputMetrics.data.length === 0 &&
                          assigneeMetrics.data.length === 0;

  const allChartsLoading = teamMetrics.loading && throughputMetrics.loading && assigneeMetrics.loading;

  return (
    <div style={containerStyle} className="responsive-container">
      <h1 style={welcomeStyle} className="responsive-title">
        Welcome back, {user?.full_name || user?.username || 'User'}!
      </h1>

      {error && (
        <ErrorMessage
          message={error}
          onDismiss={() => setError(null)}
        />
      )}

      <div style={gridStyle} className="responsive-grid">
        <div style={cardStyle(colors.primary)}>
          <div style={cardLabelStyle}>Total Teams</div>
          <div style={cardCountStyle(colors.primary)}>{stats.teamsCount}</div>
        </div>

        <div style={cardStyle(colors.status.TODO)}>
          <div style={cardLabelStyle}>To Do</div>
          <div style={cardCountStyle(colors.status.TODO)}>{stats.todoCount}</div>
        </div>

        <div style={cardStyle(colors.status.IN_PROGRESS)}>
          <div style={cardLabelStyle}>In Progress</div>
          <div style={cardCountStyle(colors.status.IN_PROGRESS)}>{stats.inProgressCount}</div>
        </div>

        <div style={cardStyle(colors.status.DONE)}>
          <div style={cardLabelStyle}>Done</div>
          <div style={cardCountStyle(colors.status.DONE)}>{stats.doneCount}</div>
        </div>

        <div style={cardStyle(colors.overdue)}>
          <div style={cardLabelStyle}>Overdue</div>
          <div style={cardCountStyle(colors.overdue)}>{stats.overdueCount}</div>
        </div>
      </div>

      {/* Team Performance Metrics Section */}
      <div style={sectionStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }} className="responsive-stack">
          <h2 style={{ ...sectionHeaderStyle, marginBottom: 0 }}>Team Performance Metrics</h2>
          {lastRefresh && (
            <div style={refreshIndicatorStyle}>
              <span>Last updated: {formatLastRefresh(lastRefresh)}</span>
            </div>
          )}
        </div>

        {allChartsLoading ? (
          <div style={chartContainerStyle}>
            <LoadingSpinner />
          </div>
        ) : allChartsEmpty && !allChartsLoading ? (
          <div style={noDataStyle}>
            No metrics data available. Complete some tasks to see performance metrics.
          </div>
        ) : (
          <div style={chartsGridStyle} className="responsive-charts-grid responsive-grid">
            {/* Team Average Times Chart */}
            <div style={chartContainerStyle}>
              <div style={chartHeaderStyle}>
                <h3 style={chartTitleStyle}>Average Cycle & Active Time by Team</h3>
                <PeriodDropdown
                  value={teamPeriod}
                  onChange={setTeamPeriod}
                  disabled={teamMetrics.loading}
                />
              </div>
              {teamMetrics.loading ? (
                <LoadingSpinner />
              ) : teamMetrics.error ? (
                <ErrorMessage message={teamMetrics.error} />
              ) : teamMetrics.data.length > 0 ? (
                <TeamMetricsChart data={teamMetrics.data} />
              ) : (
                <div style={{ ...noDataStyle, padding: '20px' }}>
                  No team metrics available for this period
                </div>
              )}
            </div>

            {/* Throughput Trend Chart */}
            <div style={chartContainerStyle}>
              <div style={chartHeaderStyle}>
                <h3 style={chartTitleStyle}>Task Completion Trend</h3>
                <PeriodDropdown
                  value={throughputPeriod}
                  onChange={setThroughputPeriod}
                  disabled={throughputMetrics.loading}
                />
              </div>
              {throughputMetrics.loading ? (
                <LoadingSpinner />
              ) : throughputMetrics.error ? (
                <ErrorMessage message={throughputMetrics.error} />
              ) : throughputMetrics.data.length > 0 ? (
                <ThroughputChart data={throughputMetrics.data} />
              ) : (
                <div style={{ ...noDataStyle, padding: '20px' }}>
                  No throughput data available for this period
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Individual Assignee Metrics Section */}
      <div style={sectionStyle}>
        <div style={chartContainerStyle}>
          <div style={chartHeaderStyle}>
            <h3 style={chartTitleStyle}>Average Cycle & Active Time by Team Member</h3>
            <PeriodDropdown
              value={assigneePeriod}
              onChange={setAssigneePeriod}
              disabled={assigneeMetrics.loading}
            />
          </div>
          {assigneeMetrics.loading ? (
            <LoadingSpinner />
          ) : assigneeMetrics.error ? (
            <ErrorMessage message={assigneeMetrics.error} />
          ) : assigneeMetrics.data.length > 0 ? (
            <AssigneeMetricsChart data={assigneeMetrics.data} />
          ) : (
            <div style={{ ...noDataStyle, padding: '20px' }}>
              No individual metrics available for this period
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
