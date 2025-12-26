import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchTask, updateTask, fetchTeam, fetchProject } from '../services/api.js';
import { colors } from '../config/colors.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import TaskForm from '../components/TaskForm.jsx';

const TaskEditPage = () => {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const [task, setTask] = useState(null);
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is a leader or admin
  const isLeaderOrAdmin = user?.is_admin || user?.team_roles?.some(r => r.role === 'LEADER');

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Refresh user data to get updated team_roles
        await refreshUser();

        // Fetch task details
        const taskData = await fetchTask(taskId);
        setTask(taskData);

        // Try to fetch team members for the assignee dropdown
        if (taskData.project_id) {
          try {
            const projectData = await fetchProject(taskData.project_id);
            if (projectData.team_id) {
              const teamData = await fetchTeam(projectData.team_id);
              setTeamMembers(teamData.members || []);
            }
          } catch {
            // Team members not available - assignee dropdown will be empty
          }
        }
      } catch (err) {
        setError(err.message || 'Failed to load task');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [taskId, refreshUser]);

  const handleSubmit = async (formData) => {
    await updateTask(taskId, formData);
    navigate(`/tasks/${taskId}`);
  };

  const handleCancel = () => {
    navigate(`/tasks/${taskId}`);
  };

  // Styles
  const containerStyle = {
    padding: '24px',
    maxWidth: '800px',
    margin: '0 auto'
  };

  const backLinkStyle = {
    color: colors.primary,
    textDecoration: 'none',
    fontSize: '14px',
    marginBottom: '16px',
    display: 'inline-block'
  };

  const headerStyle = {
    fontSize: '28px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '24px'
  };

  const accessDeniedStyle = {
    textAlign: 'center',
    padding: '60px 24px',
    backgroundColor: colors.surface,
    borderRadius: '12px'
  };

  const accessDeniedTitleStyle = {
    fontSize: '24px',
    fontWeight: 600,
    color: colors.error,
    marginBottom: '12px'
  };

  const accessDeniedTextStyle = {
    fontSize: '16px',
    color: colors.textSecondary
  };

  if (loading) {
    return (
      <div style={containerStyle}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div style={containerStyle}>
        <ErrorMessage message={error} />
        <Link to="/my-tasks" style={backLinkStyle}>Back to My Tasks</Link>
      </div>
    );
  }

  if (!isLeaderOrAdmin) {
    return (
      <div style={containerStyle}>
        <div style={accessDeniedStyle}>
          <h2 style={accessDeniedTitleStyle}>Access Denied</h2>
          <p style={accessDeniedTextStyle}>
            Only team leaders and administrators can edit tasks.
          </p>
          <Link to={`/tasks/${taskId}`} style={{ ...backLinkStyle, marginTop: '16px' }}>
            Back to Task
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <Link to={`/tasks/${taskId}`} style={backLinkStyle}>
        &larr; Back to Task
      </Link>

      <h1 style={headerStyle}>Edit Task</h1>

      <TaskForm
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        initialData={task}
        teamMembers={teamMembers}
      />
    </div>
  );
};

export default TaskEditPage;
