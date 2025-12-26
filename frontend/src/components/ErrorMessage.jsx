import { colors } from '../config/colors.js';

const ErrorMessage = ({ message, onDismiss }) => {
  const containerStyle = {
    backgroundColor: colors.errorLight,
    border: `1px solid ${colors.error}`,
    borderRadius: '8px',
    padding: '12px 16px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px'
  };

  const messageStyle = {
    color: colors.error,
    margin: 0,
    fontSize: '14px',
    fontWeight: 500
  };

  const buttonStyle = {
    background: 'none',
    border: 'none',
    color: colors.error,
    cursor: 'pointer',
    fontSize: '18px',
    padding: '0 4px',
    marginLeft: '12px',
    lineHeight: 1
  };

  return (
    <div style={containerStyle}>
      <p style={messageStyle}>{message}</p>
      {onDismiss && (
        <button style={buttonStyle} onClick={onDismiss} aria-label="Dismiss">
          &times;
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
