import { colors } from '../config/colors.js';

/**
 * Reusable pagination component for tables.
 *
 * @param {Object} props
 * @param {number} props.currentPage - Current active page (1-indexed)
 * @param {number} props.totalItems - Total number of items
 * @param {number} props.itemsPerPage - Items shown per page
 * @param {Function} props.onPageChange - Callback when page changes
 */
const Pagination = ({ currentPage, totalItems, itemsPerPage, onPageChange }) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // Don't render if only one page or no items
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  // Generate page numbers with ellipsis
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      // Always show first page
      pages.push(1);

      if (currentPage > 3) pages.push('...');

      // Show pages around current
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);

      if (currentPage < totalPages - 2) pages.push('...');

      // Always show last page
      pages.push(totalPages);
    }

    return pages;
  };

  // Styles
  const containerStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: '16px',
    padding: '12px 0',
    borderTop: `1px solid ${colors.border}`,
    flexWrap: 'wrap',
    gap: '12px'
  };

  const infoStyle = {
    fontSize: '13px',
    color: colors.textSecondary
  };

  const buttonsStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  };

  const buttonStyle = {
    padding: '6px 12px',
    fontSize: '13px',
    fontWeight: 500,
    border: `1px solid ${colors.border}`,
    borderRadius: '6px',
    backgroundColor: colors.surface,
    color: colors.text,
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  };

  const buttonActiveStyle = {
    ...buttonStyle,
    backgroundColor: colors.primary,
    border: `1px solid ${colors.primary}`,
    color: '#ffffff'
  };

  const buttonDisabledStyle = {
    ...buttonStyle,
    opacity: 0.5,
    cursor: 'not-allowed'
  };

  const ellipsisStyle = {
    padding: '6px 8px',
    fontSize: '13px',
    color: colors.textSecondary
  };

  return (
    <div style={containerStyle}>
      <span style={infoStyle}>
        Showing {startItem}-{endItem} of {totalItems}
      </span>

      <div style={buttonsStyle}>
        {/* Previous button */}
        <button
          style={currentPage === 1 ? buttonDisabledStyle : buttonStyle}
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          Previous
        </button>

        {/* Page numbers */}
        {getPageNumbers().map((page, idx) =>
          page === '...' ? (
            <span key={`ellipsis-${idx}`} style={ellipsisStyle}>...</span>
          ) : (
            <button
              key={page}
              style={page === currentPage ? buttonActiveStyle : buttonStyle}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          )
        )}

        {/* Next button */}
        <button
          style={currentPage === totalPages ? buttonDisabledStyle : buttonStyle}
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Pagination;
