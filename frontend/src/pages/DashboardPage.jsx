import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchTeams, fetchMyTasks } from '../services/api.js';
import { colors } from '../config/colors.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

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

    loadDashboardData();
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
    </div>
  );
};

export default DashboardPage;
