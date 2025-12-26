import { colors } from '../config/colors.js';
import StatusBadge from './StatusBadge.jsx';
import PriorityBadge from './PriorityBadge.jsx';

const TaskCard = ({ task, onClick, onStatusChange }) => {
  // Check if task is overdue (due_date < today and status != DONE)
  const isOverdue = () => {
    if (task.status === 'DONE' || !task.due_date) return false;
    const dueDate = new Date(task.due_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dueDate < today;
  };

  const overdue = isOverdue();

  // Format due date for display
  const formatDueDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Styles
  const cardStyle = {
    backgroundColor: colors.surface,
    borderRadius: '8px',
    padding: '16px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    border: overdue ? `2px solid ${colors.overdue}` : `1px solid ${colors.border}`,
    cursor: 'pointer',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    marginBottom: '12px'
  };

  const titleStyle = {
    fontSize: '16px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '12px',
    margin: 0
  };

  const badgeContainerStyle = {
    display: 'flex',
    gap: '8px',
    marginBottom: '12px',
    flexWrap: 'wrap'
  };

  const metaContainerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '14px',
    color: colors.textSecondary
  };

  const assigneeStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  };

  const dueDateStyle = {
    color: overdue ? colors.overdue : colors.textSecondary,
    fontWeight: overdue ? 600 : 400
  };

  const overdueTagStyle = {
    backgroundColor: colors.overdueLight,
    color: colors.overdue,
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: 600,
    marginLeft: '8px'
  };

  const handleClick = () => {
    if (onClick) {
      onClick(task);
    }
  };

  return (
    <div
      style={cardStyle}
      onClick={handleClick}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
      }}
    >
      <h3 style={titleStyle}>{task.title}</h3>

      <div style={badgeContainerStyle}>
        <StatusBadge status={task.status} />
        <PriorityBadge priority={task.priority} />
        {overdue && <span style={overdueTagStyle}>Overdue</span>}
      </div>

      <div style={metaContainerStyle}>
        <div style={assigneeStyle}>
          {task.assignee_name ? (
            <>
              <span>Assigned to:</span>
              <span style={{ fontWeight: 500 }}>{task.assignee_name}</span>
            </>
          ) : (
            <span style={{ fontStyle: 'italic' }}>Unassigned</span>
          )}
        </div>

        {task.due_date && (
          <div style={dueDateStyle}>
            Due: {formatDueDate(task.due_date)}
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskCard;
