import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from './AuthContext.jsx';
import { useLiveUpdates } from '../hooks/useLiveUpdates.js';

const LiveUpdateContext = createContext(null);

export function LiveUpdateProvider({ children }) {
  const { token, isAuthenticated } = useAuth();
  const { isConnected, lastEvent, reconnect } = useLiveUpdates(isAuthenticated ? token : null);
  const [toastMessage, setToastMessage] = useState(null);
  const [eventHandlers, setEventHandlers] = useState({});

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
      // Show toast notification
      const message = formatEventMessage(lastEvent);
      if (message) {
        setToastMessage(message);
      }

      // Notify registered handlers
      const { type, action } = lastEvent;
      const key = `${type}.${action}`;
      if (eventHandlers[key]) {
        eventHandlers[key].forEach(handler => handler(lastEvent));
      }
      // Also call handlers for type only (e.g., 'task' for any task event)
      if (eventHandlers[type]) {
        eventHandlers[type].forEach(handler => handler(lastEvent));
      }
    }
  }, [lastEvent, formatEventMessage, eventHandlers]);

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
    clearToast,
    onEvent,
    reconnect
  }), [isConnected, lastEvent, toastMessage, clearToast, onEvent, reconnect]);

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
