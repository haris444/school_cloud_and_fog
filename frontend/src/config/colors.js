// Centralized color configuration for the PMS frontend

export const colors = {
  // Primary palette
  primary: '#2563eb',
  primaryHover: '#1d4ed8',
  primaryLight: '#dbeafe',

  // Status colors
  status: {
    TODO: '#6b7280',
    IN_PROGRESS: '#f59e0b',
    DONE: '#10b981'
  },

  // Priority colors
  priority: {
    LOW: '#6b7280',
    MEDIUM: '#f59e0b',
    HIGH: '#ef4444'
  },

  // UI colors
  background: '#f9fafb',
  surface: '#ffffff',
  border: '#e5e7eb',
  text: '#111827',
  textSecondary: '#6b7280',
  textMuted: '#9ca3af',

  // Feedback
  error: '#ef4444',
  errorLight: '#fee2e2',
  success: '#10b981',
  successLight: '#d1fae5',
  warning: '#f59e0b',
  warningLight: '#fef3c7',

  // Role badges
  role: {
    ADMIN: '#7c3aed',
    LEADER: '#2563eb',
    MEMBER: '#6b7280'
  },

  // Overdue
  overdue: '#ef4444',
  overdueLight: '#fee2e2'
};

// Helper to get status color
export const getStatusColor = (status) => colors.status[status] || colors.textSecondary;

// Helper to get priority color
export const getPriorityColor = (priority) => colors.priority[priority] || colors.textSecondary;

// Helper to get role color
export const getRoleColor = (role) => colors.role[role] || colors.textSecondary;
