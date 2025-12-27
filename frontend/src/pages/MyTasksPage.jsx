import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { fetchMyTasks, updateTaskStatus } from '../services/api.js';
import { colors, getStatusColor } from '../config/colors.js';
import {
  filtersContainer,
  filterGroup,
  filterLabel,
  select,
  emptyStateTitle
} from '../styles/shared.js';
import PageWrapper from '../components/PageWrapper.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import PriorityBadge from '../components/PriorityBadge.jsx';

const STATUSES = ['TODO', 'IN_PROGRESS', 'DONE'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];

const MyTasksPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortBy, setSortBy] = useState('priority'); // 'priority' or 'due_date'
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [updateError, setUpdateError] = useState(null);

  // Load tasks on mount and when filters change
  const { data: tasksData, loading, error, refetch: loadTasks } = useAsync(
    () => {
      const filters = {};
      if (statusFilter) filters.status = statusFilter;
      if (priorityFilter) filters.priority = priorityFilter;
      return fetchMyTasks(filters);
    },
    [statusFilter, priorityFilter]
  );
  const tasks = tasksData?.tasks || tasksData || [];

  // Check if a task is overdue
  const isOverdue = (task) => {
    if (!task.due_date || task.status === 'DONE') return false;
    const dueDate = new Date(task.due_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dueDate < today;
  };

  // Handle status change
  const handleStatusChange = async (taskId, newStatus) => {
    setUpdatingTaskId(taskId);
    setUpdateError(null);
    try {
      await updateTaskStatus(taskId, newStatus);
      // Reload tasks to get updated data
      loadTasks();
    } catch (err) {
      setUpdateError(err.message || 'Failed to update status');
    } finally {
      setUpdatingTaskId(null);
    }
  };

  // Sort tasks
  const sortedTasks = [...tasks].sort((a, b) => {
    if (sortBy === 'priority') {
      const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    } else {
      // Sort by due date (nulls last)
      if (!a.due_date && !b.due_date) return 0;
      if (!a.due_date) return 1;
      if (!b.due_date) return -1;
      return new Date(a.due_date) - new Date(b.due_date);
    }
  });

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'No due date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Styles
  const selectWithMinWidth = {
    ...select,
    minWidth: '140px'
  };

  const taskListStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  };

  const getTaskCardStyle = (task) => ({
    border: `1px solid ${isOverdue(task) ? colors.overdue : colors.border}`,
    borderRadius: '8px',
    padding: '16px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    cursor: 'pointer',
    transition: 'box-shadow 0.2s, border-color 0.2s',
    boxShadow: isOverdue(task)
      ? `0 0 0 1px ${colors.overdue}`
      : '0 1px 3px rgba(0,0,0,0.1)',
    backgroundColor: isOverdue(task) ? colors.overdueLight : colors.surface
  });

  const taskInfoStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    flex: 1
  };

  const taskTitleStyle = {
    fontSize: '16px',
    fontWeight: '600',
    color: colors.text,
    margin: 0
  };

  const taskMetaStyle = {
    display: 'flex',
    gap: '16px',
    alignItems: 'center',
    fontSize: '13px',
    color: colors.textSecondary
  };

  const projectNameStyle = {
    color: colors.primary,
    fontWeight: '500'
  };

  const dueDateStyle = (overdue) => ({
    color: overdue ? colors.overdue : colors.textSecondary,
    fontWeight: overdue ? '600' : '400'
  });

  const taskActionsStyle = {
    display: 'flex',
    gap: '12px',
    alignItems: 'center'
  };

  const statusSelectStyle = {
    padding: '6px 10px',
    borderRadius: '6px',
    border: `1px solid ${colors.border}`,
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    backgroundColor: colors.surface
  };

  const emptyStateStyle = {
    textAlign: 'center',
    padding: '60px 20px',
    color: colors.textSecondary
  };

  return (
    <PageWrapper
      loading={loading}
      error={error}
      title="My Tasks"
      subtitle="Tasks assigned to you across all projects"
    >
      {/* Update error (separate from fetch error) */}
      {updateError && (
        <ErrorMessage
          message={updateError}
          onDismiss={() => setUpdateError(null)}
        />
      )}

      {/* Filters */}
      <div style={filtersContainer}>
        <div style={filterGroup}>
          <label style={filterLabel}>Status:</label>
          <select
            style={selectWithMinWidth}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            {STATUSES.map(status => (
              <option key={status} value={status}>
                {status === 'IN_PROGRESS' ? 'In Progress' : status}
              </option>
            ))}
          </select>
        </div>

        <div style={filterGroup}>
          <label style={filterLabel}>Priority:</label>
          <select
            style={selectWithMinWidth}
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="">All Priorities</option>
            {PRIORITIES.map(priority => (
              <option key={priority} value={priority}>
                {priority.charAt(0) + priority.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </div>

        <div style={filterGroup}>
          <label style={filterLabel}>Sort by:</label>
          <select
            style={selectWithMinWidth}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="priority">Priority</option>
            <option value="due_date">Due Date</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      {sortedTasks.length === 0 ? (
        <div style={emptyStateStyle}>
          <p style={emptyStateTitle}>No tasks found</p>
          <p>
            {statusFilter || priorityFilter
              ? 'Try adjusting your filters'
              : 'You have no tasks assigned to you'}
          </p>
        </div>
      ) : (
        <div style={taskListStyle}>
          {sortedTasks.map(task => {
            const taskId = task._id || task.id;
            const overdue = isOverdue(task);

            return (
              <div
                key={taskId}
                style={getTaskCardStyle(task)}
                onClick={() => navigate(`/tasks/${taskId}`)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = overdue
                    ? `0 0 0 1px ${colors.overdue}`
                    : '0 1px 3px rgba(0,0,0,0.1)';
                }}
              >
                <div style={taskInfoStyle}>
                  <h3 style={taskTitleStyle}>{task.title}</h3>
                  <div style={taskMetaStyle}>
                    {task.project_name && (
                      <span style={projectNameStyle}>{task.project_name}</span>
                    )}
                    <span style={dueDateStyle(overdue)}>
                      {overdue ? 'OVERDUE: ' : ''}{formatDate(task.due_date)}
                    </span>
                  </div>
                </div>

                <div style={taskActionsStyle}>
                  <PriorityBadge priority={task.priority} />

                  {/* Clickable status dropdown */}
                  <select
                    style={{
                      ...statusSelectStyle,
                      color: getStatusColor(task.status)
                    }}
                    value={task.status}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleStatusChange(taskId, e.target.value);
                    }}
                    disabled={updatingTaskId === taskId}
                  >
                    {STATUSES.map(status => (
                      <option key={status} value={status}>
                        {status === 'IN_PROGRESS' ? 'In Progress' : status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </PageWrapper>
  );
};

export default MyTasksPage;
