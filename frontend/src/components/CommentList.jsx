import { colors } from '../config/colors.js';

const CommentList = ({ comments, onDeleteComment, currentUserId }) => {
  // Format date nicely
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Styles
  const listStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  };

  const commentCardStyle = {
    backgroundColor: colors.surface,
    borderRadius: '8px',
    padding: '16px',
    border: `1px solid ${colors.border}`
  };

  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '8px'
  };

  const authorInfoStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px'
  };

  const authorNameStyle = {
    fontSize: '14px',
    fontWeight: 600,
    color: colors.text
  };

  const dateStyle = {
    fontSize: '12px',
    color: colors.textMuted
  };

  const contentStyle = {
    fontSize: '14px',
    color: colors.text,
    lineHeight: 1.5,
    whiteSpace: 'pre-wrap'
  };

  const deleteButtonStyle = {
    backgroundColor: 'transparent',
    border: 'none',
    color: colors.error,
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: 500,
    padding: '4px 8px',
    borderRadius: '4px',
    transition: 'background-color 0.2s ease'
  };

  const emptyStyle = {
    textAlign: 'center',
    color: colors.textSecondary,
    padding: '24px',
    fontSize: '14px'
  };

  if (!comments || comments.length === 0) {
    return (
      <div style={emptyStyle}>
        No comments yet. Be the first to comment!
      </div>
    );
  }

  return (
    <div style={listStyle}>
      {comments.map((comment) => {
        // Check if current user can delete this comment (author or admin)
        const canDelete = onDeleteComment && (
          comment.user_id === currentUserId ||
          comment.author_id === currentUserId
        );

        return (
          <div key={comment.id || comment._id} style={commentCardStyle}>
            <div style={headerStyle}>
              <div style={authorInfoStyle}>
                <span style={authorNameStyle}>
                  {comment.author_name || comment.author || 'Unknown User'}
                </span>
                <span style={dateStyle}>
                  {formatDate(comment.created_at || comment.createdAt)}
                </span>
              </div>
              {canDelete && (
                <button
                  style={deleteButtonStyle}
                  onClick={() => onDeleteComment(comment.id || comment._id)}
                  onMouseOver={(e) => e.target.style.backgroundColor = colors.errorLight}
                  onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  Delete
                </button>
              )}
            </div>
            <div style={contentStyle}>
              {comment.text || comment.content}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CommentList;
