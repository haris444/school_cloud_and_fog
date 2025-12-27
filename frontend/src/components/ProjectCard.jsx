import { colors } from '../config/colors.js';

const ProjectCard = ({ project, onClick }) => {
  const isOrphaned = project.is_orphaned || !project.team_id;

  const cardStyle = {
    backgroundColor: colors.surface,
    border: `1px solid ${isOrphaned ? '#f59e0b' : colors.border}`,
    borderRadius: '8px',
    padding: '20px',
    cursor: 'pointer',
    transition: 'box-shadow 0.2s, transform 0.2s',
  };

  const handleMouseEnter = (e) => {
    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
    e.currentTarget.style.transform = 'translateY(-2px)';
  };

  const handleMouseLeave = (e) => {
    e.currentTarget.style.boxShadow = 'none';
    e.currentTarget.style.transform = 'translateY(0)';
  };

  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '8px',
  };

  const nameStyle = {
    fontSize: '18px',
    fontWeight: 600,
    color: colors.text,
  };

  const badgeStyle = {
    fontSize: '11px',
    fontWeight: 600,
    padding: '3px 8px',
    borderRadius: '9999px',
    backgroundColor: isOrphaned ? '#f59e0b' : colors.primary,
    color: '#ffffff',
  };

  const descriptionStyle = {
    fontSize: '14px',
    color: colors.textSecondary,
    marginBottom: '12px',
    lineHeight: '1.5',
  };

  const metaStyle = {
    fontSize: '12px',
    color: colors.textMuted,
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  };

  const statusBadgeStyle = {
    fontSize: '11px',
    fontWeight: 500,
    padding: '2px 6px',
    borderRadius: '4px',
    backgroundColor: project.status === 'ACTIVE' ? '#10b981' :
                     project.status === 'COMPLETED' ? '#6366f1' : '#6b7280',
    color: '#ffffff',
  };

  return (
    <div
      style={cardStyle}
      onClick={() => onClick(project)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div style={headerStyle}>
        <h3 style={nameStyle}>{project.name}</h3>
        <span style={badgeStyle}>
          {isOrphaned ? 'No Team' : project.team_name}
        </span>
      </div>
      <p style={descriptionStyle}>
        {project.description || 'No description provided'}
      </p>
      <div style={metaStyle}>
        <span style={statusBadgeStyle}>{project.status}</span>
        <span>{project.task_count ?? 0} tasks</span>
      </div>
    </div>
  );
};

export default ProjectCard;
