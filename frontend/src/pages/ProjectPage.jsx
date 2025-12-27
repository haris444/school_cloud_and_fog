import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLiveUpdateContext } from '../context/LiveUpdateContext.jsx';
import { fetchTasks, createTask, fetchProject, fetchTeam, fetchTeams, reassignProjectTeam } from '../services/api.js';
import { colors } from '../config/colors.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import TaskCard from '../components/TaskCard.jsx';
import TaskForm from '../components/TaskForm.jsx';

const ProjectPage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const { onEvent } = useLiveUpdateContext();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [teamName, setTeamName] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showTaskForm, setShowTaskForm] = useState(false);

  // Filter state
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  // Team reassignment state (admin only)
  const [showReassign, setShowReassign] = useState(false);
  const [allTeams, setAllTeams] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [reassigning, setReassigning] = useState(false);

  // Check if user is a leader (can create tasks)
  const isLeader = user?.is_admin || user?.team_roles?.some(r => r.role === 'LEADER');

  // Subscribe to live task updates
  useEffect(() => {
    const unsubscribe = onEvent('task', (event) => {
      // Only refresh if the event is for this project
      if (event.payload?.project_id === projectId) {
        loadTasks();
      }
    });
    return unsubscribe;
  }, [onEvent, projectId]);

  // Load project and tasks
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Refresh user data to get updated team_roles
        await refreshUser();

        // Fetch project details
        const projectData = await fetchProject(projectId);
        setProject(projectData);

        // Fetch team members if project has team_id
        if (projectData.team_id) {
          try {
            const teamData = await fetchTeam(projectData.team_id);
            setTeamMembers(teamData.members || []);
            setTeamName(teamData.name || null);
          } catch {
            // Team members not available - will use empty array
          }
        }

        // Fetch tasks with filters
        await loadTasks();
      } catch (err) {
        setError(err.message || 'Failed to load project');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [projectId, refreshUser]);

  // Load tasks (separate function for re-fetching after filter changes)
  const loadTasks = async () => {
    try {
      const filters = {
        project_id: projectId
      };
      if (statusFilter) filters.status = statusFilter;
      if (priorityFilter) filters.priority = priorityFilter;

      const tasksData = await fetchTasks(filters);
      const tasksList = Array.isArray(tasksData) ? tasksData : tasksData?.tasks || [];
      setTasks(tasksList);
    } catch (err) {
      setError(err.message || 'Failed to load tasks');
    }
  };

  // Re-fetch tasks when filters change
  useEffect(() => {
    if (!loading && project) {
      loadTasks();
    }
  }, [statusFilter, priorityFilter]);

  // Handle task click - navigate to task detail
  const handleTaskClick = (task) => {
    navigate(`/tasks/${task.id || task._id}`);
  };

  // Handle create task
  const handleCreateTask = async (taskData) => {
    const newTask = {
      ...taskData,
      project_id: projectId
    };
    await createTask(newTask);
    setShowTaskForm(false);
    await loadTasks();
  };

  // Handle showing team reassignment (admin only)
  const handleShowReassign = async () => {
    if (!showReassign) {
      try {
        const teamsData = await fetchTeams();
        setAllTeams(teamsData || []);
        setSelectedTeamId(project?.team_id || '');
      } catch (err) {
        setError('Failed to load teams');
        return;
      }
    }
    setShowReassign(!showReassign);
  };

  // Handle team reassignment
  const handleReassignTeam = async () => {
    try {
      setReassigning(true);
      // Pass null to orphan the project, or the new team ID
      const newTeamId = selectedTeamId || null;
      await reassignProjectTeam(projectId, newTeamId);
      // Reload project data
      const projectData = await fetchProject(projectId);
      setProject(projectData);
      // Reload team members if assigned to a team
      if (projectData.team_id) {
        const teamData = await fetchTeam(projectData.team_id);
        setTeamMembers(teamData.members || []);
      } else {
        setTeamMembers([]);
      }
      setShowReassign(false);
    } catch (err) {
      setError(err.message || 'Failed to reassign project');
    } finally {
      setReassigning(false);
    }
  };

  // Styles
  const containerStyle = {
    padding: '24px',
    maxWidth: '1200px',
    margin: '0 auto'
  };

  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    flexWrap: 'wrap',
    gap: '16px'
  };

  const titleStyle = {
    fontSize: '28px',
    fontWeight: 600,
    color: colors.text,
    margin: 0
  };

  const descriptionStyle = {
    fontSize: '14px',
    color: colors.textSecondary,
    marginTop: '8px'
  };

  const filtersContainerStyle = {
    display: 'flex',
    gap: '16px',
    marginBottom: '24px',
    flexWrap: 'wrap',
    alignItems: 'center'
  };

  const filterGroupStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  };

  const filterLabelStyle = {
    fontSize: '14px',
    fontWeight: 500,
    color: colors.textSecondary
  };

  const selectStyle = {
    padding: '8px 12px',
    fontSize: '14px',
    border: `1px solid ${colors.border}`,
    borderRadius: '6px',
    backgroundColor: colors.surface,
    color: colors.text,
    cursor: 'pointer',
    outline: 'none'
  };

  const buttonStyle = {
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: 500,
    backgroundColor: colors.primary,
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease'
  };

  const taskListStyle = {
    display: 'flex',
    flexDirection: 'column'
  };

  const emptyStateStyle = {
    textAlign: 'center',
    padding: '48px 24px',
    backgroundColor: colors.surface,
    borderRadius: '12px',
    border: `1px dashed ${colors.border}`
  };

  const emptyTitleStyle = {
    fontSize: '18px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '8px'
  };

  const emptyDescStyle = {
    fontSize: '14px',
    color: colors.textSecondary
  };

  const formContainerStyle = {
    marginBottom: '24px'
  };

  const formHeaderStyle = {
    fontSize: '20px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '16px'
  };

  const backLinkStyle = {
    color: colors.primary,
    textDecoration: 'none',
    fontSize: '14px',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    marginBottom: '16px'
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
        <ErrorMessage message={error} onDismiss={() => setError(null)} />
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      {/* Back link */}
      {project?.team_id && (
        <a
          href={`/teams/${project.team_id}`}
          style={backLinkStyle}
          onClick={(e) => {
            e.preventDefault();
            navigate(`/teams/${project.team_id}`);
          }}
        >
          &larr; Back to Team
        </a>
      )}

      {/* Header */}
      <div style={headerStyle}>
        <div>
          <h1 style={titleStyle}>{project?.name || 'Project'}</h1>
          {project?.description && (
            <p style={descriptionStyle}>{project.description}</p>
          )}
        </div>
        {isLeader && !showTaskForm && (
          <button
            style={buttonStyle}
            onClick={() => setShowTaskForm(true)}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = colors.primaryHover;
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = colors.primary;
            }}
          >
            + New Task
          </button>
        )}
      </div>

      {/* Team Info Section (admin can reassign) */}
      <div style={{
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '14px', color: colors.textSecondary }}>Team:</span>
          <span style={{
            fontSize: '14px',
            fontWeight: 500,
            color: project?.team_id ? colors.text : '#f59e0b',
            padding: '4px 12px',
            backgroundColor: project?.team_id ? colors.background : '#fef3c7',
            borderRadius: '9999px'
          }}>
            {project?.team_id ? (teamName || 'Loading...') : 'No Team (Orphaned)'}
          </span>
        </div>
        {user?.is_admin && (
          <button
            style={{
              padding: '6px 12px',
              fontSize: '13px',
              fontWeight: 500,
              backgroundColor: showReassign ? colors.textSecondary : colors.primary,
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
            onClick={handleShowReassign}
          >
            {showReassign ? 'Cancel' : 'Change Team'}
          </button>
        )}
      </div>

      {/* Team Reassignment Form (admin only) */}
      {showReassign && user?.is_admin && (
        <div style={{
          backgroundColor: colors.background,
          border: `1px solid ${colors.border}`,
          borderRadius: '8px',
          padding: '16px',
          marginBottom: '24px'
        }}>
          <p style={{ fontSize: '13px', color: colors.textSecondary, marginBottom: '12px' }}>
            Reassign this project to a different team or make it orphaned:
          </p>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              style={{
                ...selectStyle,
                flex: 1,
                minWidth: '200px'
              }}
              value={selectedTeamId}
              onChange={(e) => setSelectedTeamId(e.target.value)}
            >
              <option value="">No Team (Orphaned)</option>
              {allTeams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
            <button
              style={{
                ...buttonStyle,
                padding: '8px 16px'
              }}
              onClick={handleReassignTeam}
              disabled={reassigning}
            >
              {reassigning ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      )}

      {/* Task Form */}
      {showTaskForm && (
        <div style={formContainerStyle}>
          <h2 style={formHeaderStyle}>Create New Task</h2>
          <TaskForm
            onSubmit={handleCreateTask}
            onCancel={() => setShowTaskForm(false)}
            teamMembers={teamMembers}
          />
        </div>
      )}

      {/* Filters */}
      <div style={filtersContainerStyle}>
        <div style={filterGroupStyle}>
          <label style={filterLabelStyle}>Status:</label>
          <select
            style={selectStyle}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DONE">Done</option>
          </select>
        </div>

        <div style={filterGroupStyle}>
          <label style={filterLabelStyle}>Priority:</label>
          <select
            style={selectStyle}
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="">All</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      <div style={taskListStyle}>
        {tasks.length === 0 ? (
          <div style={emptyStateStyle}>
            <div style={emptyTitleStyle}>No tasks found</div>
            <div style={emptyDescStyle}>
              {statusFilter || priorityFilter
                ? 'Try adjusting your filters to see more tasks.'
                : isLeader
                ? 'Create your first task to get started.'
                : 'No tasks have been created for this project yet.'}
            </div>
          </div>
        ) : (
          tasks.map(task => (
            <TaskCard
              key={task.id || task._id}
              task={task}
              onClick={handleTaskClick}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default ProjectPage;
