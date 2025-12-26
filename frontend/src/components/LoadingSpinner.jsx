import { colors } from '../config/colors.js';

const LoadingSpinner = ({ size = 'md' }) => {
  const sizes = {
    sm: 20,
    md: 40,
    lg: 60
  };

  const spinnerSize = sizes[size] || sizes.md;
  const borderWidth = size === 'sm' ? 2 : size === 'lg' ? 4 : 3;

  const containerStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '20px'
  };

  const spinnerStyle = {
    width: spinnerSize,
    height: spinnerSize,
    border: `${borderWidth}px solid ${colors.primaryLight}`,
    borderTop: `${borderWidth}px solid ${colors.primary}`,
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  };

  return (
    <div style={containerStyle}>
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
      <div style={spinnerStyle}></div>
    </div>
  );
};

export default LoadingSpinner;
