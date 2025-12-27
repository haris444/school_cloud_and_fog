// Centralized color configuration for the PMS frontend
// Color scheme: Warm, earthy tones (Mustard Olive palette)

export const colors = {
  // Primary palette
  primary: '#6C651F',        // Mustard Olive
  primaryHover: '#655D20',   // Olive Brown
  primaryLight: '#CBCBB0',   // Pale Olive

  // Status colors
  status: {
    TODO: '#B97705',         // Golden Brown
    IN_PROGRESS: '#B97705',  // Golden Brown
    DONE: '#909D7B'          // Sage Green
  },

  // Priority colors
  priority: {
    LOW: '#745A51',          // Taupe Brown
    MEDIUM: '#B97705',       // Golden Brown
    HIGH: '#E16228'          // Burnt Orange
  },

  // UI colors
  background: '#F9F1E8',     // Cream
  surface: '#FFFFFF',        // White
  surfaceAlt: '#CBB3A2',     // Beige (hover states, alternating rows)
  surfaceTertiary: '#CBCBB0', // Pale Olive
  border: '#CBB3A2',         // Beige
  borderAccent: '#6C651F',   // Mustard Olive (focused inputs)
  text: '#1A1A1A',           // Charcoal Gray
  textHeading: '#402C1C',    // Dark Brown
  textSecondary: '#8B8B89',  // Medium Gray
  textMuted: '#8B8B89',      // Medium Gray

  // Feedback
  error: '#E16228',          // Burnt Orange
  errorLight: '#FDEAE2',     // Light Burnt Orange
  success: '#909D7B',        // Sage Green
  successLight: '#E8EDE4',   // Light Sage Green
  warning: '#B97705',        // Golden Brown
  warningLight: '#FEF5E6',   // Light Golden Brown

  // Role badges
  role: {
    ADMIN: '#6C651F',        // Mustard Olive
    LEADER: '#6C651F',       // Mustard Olive
    MEMBER: '#745A51'        // Taupe Brown
  },

  // Overdue
  overdue: '#E16228',        // Burnt Orange
  overdueLight: '#FDEAE2',   // Light Burnt Orange

  // Secondary/destructive actions
  secondary: '#745A51',      // Taupe Brown
  secondaryHover: '#402C1C', // Dark Brown
  danger: '#E16228',         // Burnt Orange
  dangerHover: '#C85420'     // Darker Burnt Orange
};

// Helper to get status color
export const getStatusColor = (status) => colors.status[status] || colors.textSecondary;

// Helper to get priority color
export const getPriorityColor = (priority) => colors.priority[priority] || colors.textSecondary;

// Helper to get role color
export const getRoleColor = (role) => colors.role[role] || colors.textSecondary;
