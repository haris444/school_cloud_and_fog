import { colors } from '../config/colors.js';

const TeamCard = ({ team, onClick }) => {
  const cardStyle = {
    backgroundColor: colors.surface,
    border: `1px solid ${colors.border}`,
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

  const nameStyle = {
    fontSize: '18px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '8px',
  };

  const descriptionStyle = {
    fontSize: '14px',
    color: colors.textSecondary,
    marginBottom: '12px',
    lineHeight: '1.5',
  };

  const memberCountStyle = {
    fontSize: '12px',
    color: colors.textMuted,
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  };

  const memberCount = team.member_count ?? team.members?.length ?? 0;

  return (
    <div
      style={cardStyle}
      onClick={() => onClick(team)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <h3 style={nameStyle}>{team.name}</h3>
      <p style={descriptionStyle}>
        {team.description || 'No description provided'}
      </p>
      <div style={memberCountStyle}>
        <span>{memberCount} {memberCount === 1 ? 'member' : 'members'}</span>
      </div>
    </div>
  );
};

export default TeamCard;
