import { useEffect, useState } from 'react';
import { useLiveUpdateContext } from '../context/LiveUpdateContext.jsx';

function UpdateToast() {
  const { toastMessage, clearToast, isConnected } = useLiveUpdateContext();
  const [visible, setVisible] = useState(false);
  const [displayMessage, setDisplayMessage] = useState('');

  useEffect(() => {
    if (toastMessage) {
      setDisplayMessage(toastMessage);
      setVisible(true);

      // Auto-dismiss after 3 seconds
      const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(clearToast, 300); // Clear after fade out
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [toastMessage, clearToast]);

  const handleDismiss = () => {
    setVisible(false);
    setTimeout(clearToast, 300);
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
      alignItems: 'flex-end'
    }}>
      {/* Connection Status Indicator */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '12px',
        color: isConnected ? '#22c55e' : '#ef4444',
        opacity: 0.8
      }}>
        <div style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: isConnected ? '#22c55e' : '#ef4444'
        }} />
        {isConnected ? 'Live' : 'Disconnected'}
      </div>

      {/* Toast Message */}
      {displayMessage && (
        <div
          style={{
            backgroundColor: '#1f2937',
            color: '#f3f4f6',
            padding: '12px 16px',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            opacity: visible ? 1 : 0,
            transform: visible ? 'translateY(0)' : 'translateY(10px)',
            transition: 'opacity 0.3s ease, transform 0.3s ease',
            maxWidth: '300px'
          }}
        >
          <span style={{ flex: 1 }}>{displayMessage}</span>
          <button
            onClick={handleDismiss}
            style={{
              background: 'none',
              border: 'none',
              color: '#9ca3af',
              cursor: 'pointer',
              padding: '2px',
              fontSize: '16px',
              lineHeight: 1
            }}
          >
            &times;
          </button>
        </div>
      )}
    </div>
  );
}

export default UpdateToast;
