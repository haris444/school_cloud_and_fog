import { useState } from 'react';
import { colors } from '../config/colors.js';

const CommentForm = ({ onSubmit, disabled }) => {
  const [content, setContent] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (content.trim() && !disabled) {
      onSubmit(content.trim());
      setContent('');
    }
  };

  // Styles
  const formStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  };

  const textareaStyle = {
    width: '100%',
    minHeight: '100px',
    padding: '12px',
    fontSize: '14px',
    fontFamily: 'inherit',
    border: `1px solid ${colors.border}`,
    borderRadius: '8px',
    resize: 'vertical',
    outline: 'none',
    transition: 'border-color 0.2s ease',
    boxSizing: 'border-box'
  };

  const buttonStyle = {
    alignSelf: 'flex-end',
    backgroundColor: disabled ? colors.textMuted : colors.primary,
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'background-color 0.2s ease',
    opacity: disabled ? 0.6 : 1
  };

  return (
    <form style={formStyle} onSubmit={handleSubmit}>
      <textarea
        style={textareaStyle}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Write a comment..."
        disabled={disabled}
        onFocus={(e) => e.target.style.borderColor = colors.primary}
        onBlur={(e) => e.target.style.borderColor = colors.border}
      />
      <button
        type="submit"
        style={buttonStyle}
        disabled={disabled || !content.trim()}
        onMouseOver={(e) => {
          if (!disabled) e.target.style.backgroundColor = colors.primaryHover;
        }}
        onMouseOut={(e) => {
          if (!disabled) e.target.style.backgroundColor = colors.primary;
        }}
      >
        Add Comment
      </button>
    </form>
  );
};

export default CommentForm;
