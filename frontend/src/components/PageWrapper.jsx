import { container, containerNarrow, containerWide, title as titleStyle, subtitle as subtitleStyle } from '../styles/shared.js';
import LoadingSpinner from './LoadingSpinner.jsx';
import ErrorMessage from './ErrorMessage.jsx';

/**
 * Wrapper component for pages that handles common patterns:
 * - Loading state with spinner
 * - Error state with dismissible message
 * - Consistent container styling
 * - Optional title and subtitle
 *
 * @param {Object} props
 * @param {boolean} props.loading - Show loading spinner
 * @param {string} props.error - Error message to display
 * @param {Function} props.onErrorDismiss - Callback when error is dismissed
 * @param {string} props.title - Page title
 * @param {string} props.subtitle - Page subtitle
 * @param {React.ReactNode} props.children - Page content
 * @param {React.ReactNode} props.headerRight - Content to show on right side of header
 * @param {'default'|'narrow'|'wide'} props.maxWidth - Container width variant
 * @param {Object} props.style - Additional container styles
 *
 * @example
 * <PageWrapper loading={loading} error={error} title="Dashboard">
 *   <DashboardContent />
 * </PageWrapper>
 *
 * @example
 * <PageWrapper
 *   loading={loading}
 *   error={error}
 *   onErrorDismiss={() => setError(null)}
 *   title="Team Details"
 *   headerRight={<button>+ New Task</button>}
 *   maxWidth="wide"
 * >
 *   <TeamContent />
 * </PageWrapper>
 */
const PageWrapper = ({
  loading = false,
  error = null,
  onErrorDismiss,
  title,
  subtitle,
  children,
  headerRight,
  maxWidth = 'default',
  style = {}
}) => {
  // Select container style based on maxWidth prop
  const containerStyles = {
    default: container,
    narrow: containerNarrow,
    wide: containerWide
  };

  const containerStyle = {
    ...containerStyles[maxWidth],
    ...style
  };

  // Loading state - show spinner only
  if (loading) {
    return (
      <div style={containerStyle}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Header styles
  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '24px',
    flexWrap: 'wrap',
    gap: '16px'
  };

  const titleContainerStyle = {
    flex: 1
  };

  return (
    <div style={containerStyle}>
      {/* Error message (dismissible) */}
      {error && (
        <ErrorMessage
          message={error}
          onDismiss={onErrorDismiss}
        />
      )}

      {/* Header with title and optional right content */}
      {(title || headerRight) && (
        <div style={headerStyle}>
          {title && (
            <div style={titleContainerStyle}>
              <h1 style={{ ...titleStyle, margin: 0 }}>{title}</h1>
              {subtitle && (
                <p style={{ ...subtitleStyle, textAlign: 'left', marginBottom: 0, marginTop: '8px' }}>
                  {subtitle}
                </p>
              )}
            </div>
          )}
          {headerRight}
        </div>
      )}

      {/* Page content */}
      {children}
    </div>
  );
};

export default PageWrapper;
