import { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext.jsx';
import { useLiveUpdates } from '../hooks/useLiveUpdates.js';

const LiveUpdateContext = createContext(null);

export function LiveUpdateProvider({ children }) {
  const { token, isAuthenticated, user, refreshUser } = useAuth();
  const { isConnected, lastEvent, reconnect } = useLiveUpdates(isAuthenticated ? token : null);
  const [toastMessage, setToastMessage] = useState(null);
  const [toastType, setToastType] = useState('info'); // 'info' | 'warning' | 'error'
  const [eventHandlers, setEventHandlers] = useState({});
  const userIdRef = useRef(null);

  // Keep user ID in ref to avoid stale closures
  useEffect(() => {
    userIdRef.current = user?.id;
  }, [user?.id]);

  // Format event for toast display
  const formatEventMessage = useCallback((event) => {
    if (!event) return null;

    const { type, action } = event;
    const actionText = {
      created: 'created',
      updated: 'updated',
      deleted: 'deleted',
      added: 'added',
      removed: 'removed'
    }[action] || action;

    const typeText = {
      task: 'Task',
      comment: 'Comment',
      team: 'Team',
      project: 'Project',
      member: 'Member'
    }[type] || type;

    return `${typeText} ${actionText}`;
  }, []);

  // Process incoming events
  useEffect(() => {
    if (lastEvent) {
      const { type, action, data } = lastEvent;

      // Special handling: current user was removed from a team
      if (type === 'member' && action === 'removed' && data?.user_id === userIdRef.current) {
        setToastMessage('You have been removed from a team. Your access to its projects and tasks has been revoked.');
        setToastType('warning');
        // Refresh user data to update team_roles
        refreshUser();
      } else {
        // Show regular toast notification
        const message = formatEventMessage(lastEvent);
        if (message) {
          setToastMessage(message);
          setToastType('info');
        }
      }

      // Notify registered handlers
      const key = `${type}.${action}`;
      if (eventHandlers[key]) {
        eventHandlers[key].forEach(handler => handler(lastEvent));
      }
      // Also call handlers for type only (e.g., 'task' for any task event)
      if (eventHandlers[type]) {
        eventHandlers[type].forEach(handler => handler(lastEvent));
      }
    }
  }, [lastEvent, formatEventMessage, eventHandlers, refreshUser]);

  // Register an event handler
  const onEvent = useCallback((eventKey, handler) => {
    setEventHandlers(prev => {
      const handlers = prev[eventKey] || [];
      return {
        ...prev,
        [eventKey]: [...handlers, handler]
      };
    });

    // Return unsubscribe function
    return () => {
      setEventHandlers(prev => {
        const handlers = prev[eventKey] || [];
        return {
          ...prev,
          [eventKey]: handlers.filter(h => h !== handler)
        };
      });
    };
  }, []);

  // Clear toast message
  const clearToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  const value = useMemo(() => ({
    isConnected,
    lastEvent,
    toastMessage,
    toastType,
    clearToast,
    onEvent,
    reconnect
  }), [isConnected, lastEvent, toastMessage, toastType, clearToast, onEvent, reconnect]);

  return (
    <LiveUpdateContext.Provider value={value}>
      {children}
    </LiveUpdateContext.Provider>
  );
}

export function useLiveUpdateContext() {
  const context = useContext(LiveUpdateContext);
  if (!context) {
    throw new Error('useLiveUpdateContext must be used within a LiveUpdateProvider');
  }
  return context;
}

export default LiveUpdateContext;
