import { colors, getPriorityColor } from '../config/colors.js';

const PriorityBadge = ({ priority }) => {
  const badgeStyle = {
    backgroundColor: getPriorityColor(priority),
    color: '#ffffff',
    padding: '4px 12px',
    borderRadius: '9999px',
    fontSize: '12px',
    fontWeight: 600,
    display: 'inline-block',
    textTransform: 'capitalize'
  };

  const displayText = priority.charAt(0) + priority.slice(1).toLowerCase();

  return (
    <span style={badgeStyle}>{displayText}</span>
  );
};

export default PriorityBadge;
