import { colors } from '../config/colors.js';

// =============================================================================
// LAYOUT
// =============================================================================

export const container = {
  padding: '24px',
  maxWidth: '1200px',
  margin: '0 auto'
};

export const containerNarrow = {
  ...container,
  maxWidth: '900px'
};

export const containerWide = {
  ...container,
  maxWidth: '1400px'
};

export const containerCentered = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: colors.background
};

export const pageHeader = {
  marginBottom: '24px'
};

// =============================================================================
// TYPOGRAPHY
// =============================================================================

export const title = {
  fontSize: '28px',
  fontWeight: 600,
  color: colors.text,
  marginBottom: '8px'
};

export const subtitle = {
  fontSize: '14px',
  color: colors.textSecondary,
  textAlign: 'center',
  marginBottom: '32px'
};

export const sectionTitle = {
  fontSize: '20px',
  fontWeight: 600,
  color: colors.text
};

export const description = {
  fontSize: '14px',
  color: colors.textSecondary,
  marginTop: '8px'
};

// =============================================================================
// FORMS
// =============================================================================

export const formGroup = {
  marginBottom: '16px'
};

export const label = {
  display: 'block',
  fontSize: '14px',
  fontWeight: 500,
  color: colors.text,
  marginBottom: '8px'
};

export const input = {
  width: '100%',
  padding: '10px 12px',
  fontSize: '14px',
  border: `1px solid ${colors.border}`,
  borderRadius: '6px',
  outline: 'none',
  boxSizing: 'border-box'
};

export const textarea = {
  ...input,
  minHeight: '100px',
  resize: 'vertical',
  fontFamily: 'inherit'
};

export const select = {
  padding: '8px 12px',
  fontSize: '14px',
  border: `1px solid ${colors.border}`,
  borderRadius: '6px',
  backgroundColor: colors.surface,
  color: colors.text,
  cursor: 'pointer',
  outline: 'none'
};

export const inputError = {
  borderColor: colors.error
};

export const errorText = {
  color: colors.error,
  fontSize: '12px',
  marginTop: '4px'
};

// =============================================================================
// BUTTONS
// =============================================================================

export const buttonBase = {
  padding: '8px 16px',
  fontSize: '14px',
  fontWeight: 500,
  borderRadius: '6px',
  cursor: 'pointer',
  border: 'none',
  transition: 'background-color 0.2s ease'
};

export const buttonPrimary = {
  ...buttonBase,
  backgroundColor: colors.primary,
  color: '#ffffff'
};

export const buttonDanger = {
  ...buttonBase,
  backgroundColor: colors.error,
  color: '#ffffff'
};

export const buttonSuccess = {
  ...buttonBase,
  backgroundColor: colors.success,
  color: '#ffffff'
};

export const buttonCancel = {
  ...buttonBase,
  backgroundColor: colors.background,
  color: colors.text,
  border: `1px solid ${colors.border}`
};

export const buttonFullWidth = {
  ...buttonPrimary,
  width: '100%',
  padding: '12px 16px',
  fontSize: '16px'
};

// =============================================================================
// SECTIONS & CARDS
// =============================================================================

export const section = {
  backgroundColor: colors.surface,
  borderRadius: '12px',
  padding: '24px',
  marginBottom: '24px',
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
};

export const sectionHeader = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '20px'
};

export const card = {
  backgroundColor: colors.surface,
  borderRadius: '12px',
  padding: '20px',
  border: `1px solid ${colors.border}`,
  cursor: 'pointer',
  transition: 'box-shadow 0.2s, transform 0.2s'
};

export const cardHeader = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  marginBottom: '12px'
};

// =============================================================================
// TABLES
// =============================================================================

export const table = {
  width: '100%',
  borderCollapse: 'collapse'
};

export const th = {
  textAlign: 'left',
  padding: '12px 16px',
  backgroundColor: colors.background,
  color: colors.textSecondary,
  fontSize: '12px',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
  borderBottom: `1px solid ${colors.border}`
};

export const td = {
  padding: '12px 16px',
  borderBottom: `1px solid ${colors.border}`,
  color: colors.text,
  fontSize: '14px'
};

// =============================================================================
// EMPTY STATES
// =============================================================================

export const emptyState = {
  textAlign: 'center',
  padding: '48px 24px',
  backgroundColor: colors.surface,
  borderRadius: '12px',
  border: `1px dashed ${colors.border}`
};

export const emptyStateTitle = {
  fontSize: '18px',
  fontWeight: 600,
  color: colors.text,
  marginBottom: '8px'
};

export const emptyStateDescription = {
  fontSize: '14px',
  color: colors.textSecondary
};

// =============================================================================
// GRID LAYOUTS
// =============================================================================

export const grid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
  gap: '20px'
};

export const flexRow = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px'
};

export const flexBetween = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center'
};

// =============================================================================
// LINKS
// =============================================================================

export const link = {
  color: colors.primary,
  textDecoration: 'none',
  fontWeight: 500,
  cursor: 'pointer'
};

export const backLink = {
  color: colors.primary,
  textDecoration: 'none',
  fontSize: '14px',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
  marginBottom: '16px'
};

// =============================================================================
// MODALS
// =============================================================================

export const modalOverlay = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000
};

export const modalDialog = {
  backgroundColor: colors.surface,
  borderRadius: '12px',
  padding: '24px',
  width: '100%',
  maxWidth: '400px',
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)'
};

export const modalTitle = {
  fontSize: '18px',
  fontWeight: 600,
  color: colors.text,
  marginBottom: '12px'
};

export const modalText = {
  fontSize: '14px',
  color: colors.textSecondary,
  marginBottom: '24px'
};

export const modalButtons = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '12px'
};

// =============================================================================
// FILTERS
// =============================================================================

export const filtersContainer = {
  display: 'flex',
  gap: '16px',
  marginBottom: '24px',
  flexWrap: 'wrap',
  alignItems: 'center'
};

export const filterGroup = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px'
};

export const filterLabel = {
  fontSize: '14px',
  fontWeight: 500,
  color: colors.textSecondary
};

// =============================================================================
// ACCESS DENIED
// =============================================================================

export const accessDenied = {
  textAlign: 'center',
  padding: '60px 24px'
};

export const accessDeniedTitle = {
  fontSize: '24px',
  fontWeight: 600,
  color: colors.error,
  marginBottom: '12px'
};

export const accessDeniedText = {
  fontSize: '16px',
  color: colors.textSecondary
};

// =============================================================================
// AUTH FORMS (Login/Signup specific)
// =============================================================================

export const authCard = {
  backgroundColor: colors.surface,
  padding: '40px',
  borderRadius: '12px',
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
  width: '100%',
  maxWidth: '400px'
};

export const authTitle = {
  fontSize: '28px',
  fontWeight: 600,
  color: colors.text,
  textAlign: 'center',
  marginBottom: '8px'
};

export const authSubtitle = {
  fontSize: '14px',
  color: colors.textSecondary,
  textAlign: 'center',
  marginBottom: '32px'
};

export const authFooter = {
  textAlign: 'center',
  marginTop: '24px',
  fontSize: '14px',
  color: colors.textSecondary
};
