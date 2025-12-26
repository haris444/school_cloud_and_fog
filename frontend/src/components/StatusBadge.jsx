import { colors, getStatusColor } from '../config/colors.js';

const StatusBadge = ({ status }) => {
  const badgeStyle = {
    backgroundColor: getStatusColor(status),
    color: '#ffffff',
    padding: '4px 12px',
    borderRadius: '9999px',
    fontSize: '12px',
    fontWeight: 600,
    display: 'inline-block',
    textTransform: 'uppercase'
  };

  const displayText = status === 'IN_PROGRESS' ? 'In Progress' : status;

  return (
    <span style={badgeStyle}>{displayText}</span>
  );
};

export default StatusBadge;
