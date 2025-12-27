import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLiveUpdateContext } from '../context/LiveUpdateContext.jsx';
import { fetchTask, fetchComments, addComment, deleteComment, updateTaskStatus, updateTask, fetchProject, fetchTeam } from '../services/api.js';
import { colors, getStatusColor, getPriorityColor } from '../config/colors.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import PriorityBadge from '../components/PriorityBadge.jsx';
import CommentList from '../components/CommentList.jsx';
import CommentForm from '../components/CommentForm.jsx';

const TaskDetailPage = () => {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const { onEvent } = useLiveUpdateContext();

  const [task, setTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [projectName, setProjectName] = useState(null);
  const [teamName, setTeamName] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [commentSubmitting, setCommentSubmitting] = useState(false);

  // Check if user is a leader or admin
  const isLeaderOrAdmin = user?.is_admin || user?.team_roles?.some(r => r.role === 'LEADER');

  // Reload task data
  const reloadTask = useCallback(async () => {
    try {
      const taskData = await fetchTask(taskId);
      setTask(taskData);
    } catch (err) {
      console.error('Failed to reload task:', err);
    }
  }, [taskId]);

  // Reload comments
  const reloadComments = useCallback(async () => {
    try {
      const commentsData = await fetchComments(taskId);
      setComments(Array.isArray(commentsData) ? commentsData : commentsData?.comments || []);
    } catch (err) {
      console.error('Failed to reload comments:', err);
    }
  }, [taskId]);

  // Subscribe to live task updates
  useEffect(() => {
    const unsubscribeTask = onEvent('task', (event) => {
      if (event.payload?.id === taskId) {
        reloadTask();
      }
    });

    const unsubscribeComment = onEvent('comment', (event) => {
      if (event.payload?.task_id === taskId) {
        reloadComments();
      }
    });

    return () => {
      unsubscribeTask();
      unsubscribeComment();
    };
  }, [onEvent, taskId, reloadTask, reloadComments]);

  // Format date nicely
  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format date for display (date only)
  const formatDateOnly = (dateString) => {
    if (!dateString) return 'Not set';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Check if task is overdue
  const isOverdue = (task) => {
    if (!task || !task.due_date || task.status === 'DONE') return false;
    const dueDate = new Date(task.due_date);
    return dueDate < new Date();
  };

  // Load task and comments
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Refresh user data to get updated team_roles
        await refreshUser();

        const [taskData, commentsData] = await Promise.all([
          fetchTask(taskId),
          fetchComments(taskId)
        ]);

        setTask(taskData);
        setComments(Array.isArray(commentsData) ? commentsData : commentsData?.comments || []);

        // Fetch project and team names
        if (taskData.project_id) {
          try {
            const projectData = await fetchProject(taskData.project_id);
            setProjectName(projectData.name || null);
            if (projectData.team_id) {
              try {
                const teamData = await fetchTeam(projectData.team_id);
                setTeamName(teamData.name || null);
              } catch {
                // Team fetch failed - leave as null
              }
            }
          } catch {
            // Project fetch failed - leave as null
          }
        }
      } catch (err) {
        setError(err.message || 'Failed to load task details');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [taskId, refreshUser]);

  // Handle status change
  const handleStatusChange = async (newStatus) => {
    try {
      setStatusUpdating(true);
      await updateTaskStatus(taskId, newStatus);
      setTask(prev => ({ ...prev, status: newStatus }));
    } catch (err) {
      setError(err.message || 'Failed to update status');
    } finally {
      setStatusUpdating(false);
    }
  };

  // Handle add comment
  const handleAddComment = async (text) => {
    try {
      setCommentSubmitting(true);
      const newComment = await addComment(taskId, text);
      setComments(prev => [...prev, newComment]);
    } catch (err) {
      setError(err.message || 'Failed to add comment');
    } finally {
      setCommentSubmitting(false);
    }
  };

  // Handle delete comment
  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;

    try {
      await deleteComment(taskId, commentId);
      setComments(prev => prev.filter(c => (c.id || c._id) !== commentId));
    } catch (err) {
      setError(err.message || 'Failed to delete comment');
    }
  };

  // Styles
  const containerStyle = {
    padding: '24px',
    maxWidth: '900px',
    margin: '0 auto'
  };

  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '24px',
    gap: '16px',
    flexWrap: 'wrap'
  };

  const titleContainerStyle = {
    flex: 1
  };

  const backLinkStyle = {
    color: colors.primary,
    textDecoration: 'none',
    fontSize: '14px',
    marginBottom: '8px',
    display: 'inline-block'
  };

  const titleStyle = {
    fontSize: '28px',
    fontWeight: 600,
    color: colors.text,
    margin: '8px 0',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap'
  };

  const overdueBadgeStyle = {
    backgroundColor: colors.overdueLight,
    color: colors.overdue,
    padding: '4px 12px',
    borderRadius: '9999px',
    fontSize: '12px',
    fontWeight: 600
  };

  const cardStyle = {
    backgroundColor: colors.surface,
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '24px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    border: isOverdue(task) ? `2px solid ${colors.overdue}` : 'none'
  };

  const sectionTitleStyle = {
    fontSize: '18px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '16px',
    paddingBottom: '8px',
    borderBottom: `1px solid ${colors.border}`
  };

  const detailsGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px'
  };

  const detailItemStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  };

  const detailLabelStyle = {
    fontSize: '12px',
    fontWeight: 600,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  };

  const detailValueStyle = {
    fontSize: '14px',
    color: colors.text
  };

  const descriptionStyle = {
    fontSize: '14px',
    color: colors.text,
    lineHeight: 1.6,
    whiteSpace: 'pre-wrap'
  };

  const statusSelectStyle = {
    padding: '8px 12px',
    fontSize: '14px',
    border: `1px solid ${colors.border}`,
    borderRadius: '8px',
    backgroundColor: colors.surface,
    color: colors.text,
    cursor: statusUpdating ? 'wait' : 'pointer',
    outline: 'none',
    minWidth: '150px'
  };

  const editButtonStyle = {
    backgroundColor: colors.primary,
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s ease'
  };

  const actionsStyle = {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
    flexWrap: 'wrap'
  };

  if (loading) {
    return (
      <div style={containerStyle}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!task) {
    return (
      <div style={containerStyle}>
        <ErrorMessage message="Task not found" />
        <Link to="/my-tasks" style={backLinkStyle}>Back to My Tasks</Link>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      {error && (
        <ErrorMessage message={error} onDismiss={() => setError(null)} />
      )}

      {/* Header */}
      <div style={headerStyle}>
        <div style={titleContainerStyle}>
          <Link to="/my-tasks" style={backLinkStyle}>
            &larr; Back to Tasks
          </Link>
          <h1 style={titleStyle}>
            {task.title}
            {isOverdue(task) && (
              <span style={overdueBadgeStyle}>OVERDUE</span>
            )}
          </h1>
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
          </div>
        </div>

        <div style={actionsStyle}>
          {/* Status dropdown */}
          <select
            style={statusSelectStyle}
            value={task.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            disabled={statusUpdating}
          >
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DONE">Done</option>
          </select>

          {/* Edit button for leaders */}
          {isLeaderOrAdmin && (
            <button
              style={editButtonStyle}
              onClick={() => navigate(`/tasks/${taskId}/edit`)}
              onMouseOver={(e) => e.target.style.backgroundColor = colors.primaryHover}
              onMouseOut={(e) => e.target.style.backgroundColor = colors.primary}
            >
              Edit Task
            </button>
          )}
        </div>
      </div>

      {/* Task Details Card */}
      <div style={cardStyle}>
        <h2 style={sectionTitleStyle}>Task Details</h2>

        {/* Description */}
        {task.description && (
          <div style={{ marginBottom: '24px' }}>
            <div style={detailLabelStyle}>Description</div>
            <div style={descriptionStyle}>{task.description}</div>
          </div>
        )}

        {/* Details Grid */}
        <div style={detailsGridStyle}>
          <div style={detailItemStyle}>
            <span style={detailLabelStyle}>Assignee</span>
            <span style={detailValueStyle}>
              {task.assignee_name || task.assignee || 'Unassigned'}
            </span>
          </div>

          <div style={detailItemStyle}>
            <span style={detailLabelStyle}>Due Date</span>
            <span style={{
              ...detailValueStyle,
              color: isOverdue(task) ? colors.overdue : colors.text,
              fontWeight: isOverdue(task) ? 600 : 'normal'
            }}>
              {formatDateOnly(task.due_date)}
            </span>
          </div>

          <div style={detailItemStyle}>
            <span style={detailLabelStyle}>Project</span>
            <span style={detailValueStyle}>
              {projectName || task.project_name || task.project || 'N/A'}
            </span>
          </div>

          <div style={detailItemStyle}>
            <span style={detailLabelStyle}>Team</span>
            <span style={detailValueStyle}>
              {teamName || task.team_name || task.team || 'N/A'}
            </span>
          </div>

          <div style={detailItemStyle}>
            <span style={detailLabelStyle}>Created</span>
            <span style={detailValueStyle}>
              {formatDate(task.created_at || task.createdAt)}
            </span>
          </div>

          <div style={detailItemStyle}>
            <span style={detailLabelStyle}>Last Updated</span>
            <span style={detailValueStyle}>
              {formatDate(task.updated_at || task.updatedAt)}
            </span>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div style={cardStyle}>
        <h2 style={sectionTitleStyle}>Comments ({comments.length})</h2>

        <CommentList
          comments={comments}
          onDeleteComment={handleDeleteComment}
          currentUserId={user?.id || user?._id}
        />

        <div style={{ marginTop: '24px' }}>
          <CommentForm
            onSubmit={handleAddComment}
            disabled={commentSubmitting}
          />
        </div>
      </div>
    </div>
  );
};

export default TaskDetailPage;
