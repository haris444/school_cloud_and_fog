import { useState, useEffect } from 'react';
import { colors } from '../config/colors.js';
import {
  formGroup,
  label,
  input,
  textarea,
  select,
  inputError,
  errorText,
  buttonBase,
  buttonPrimary,
  buttonCancel
} from '../styles/shared.js';

const TaskForm = ({ onSubmit, onCancel, initialData, teamMembers }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
    assignee_id: '',
    due_date: ''
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Populate form with initial data if editing
  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        priority: initialData.priority || 'MEDIUM',
        assignee_id: initialData.assignee_id || '',
        due_date: initialData.due_date ? initialData.due_date.split('T')[0] : ''
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when field is modified
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      // Prepare data for submission
      const submitData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        priority: formData.priority,
        assignee_id: formData.assignee_id || null,
        due_date: formData.due_date || null
      };
      await onSubmit(submitData);
    } catch (err) {
      setErrors({ submit: err.message || 'Failed to save task' });
    } finally {
      setSubmitting(false);
    }
  };

  // Component-specific styles
  const formStyle = {
    backgroundColor: colors.surface,
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    border: `1px solid ${colors.border}`
  };

  const formGroupStyle = {
    ...formGroup,
    marginBottom: '20px'
  };

  const labelStyle = {
    ...label,
    marginBottom: '6px'
  };

  const inputStyle = {
    ...input,
    transition: 'border-color 0.2s ease'
  };

  const inputErrorStyle = {
    ...inputStyle,
    ...inputError
  };

  const textareaStyle = {
    ...textarea,
    transition: 'border-color 0.2s ease'
  };

  const selectStyle = {
    ...select,
    width: '100%',
    padding: '10px 12px',
    transition: 'border-color 0.2s ease'
  };

  const buttonContainerStyle = {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
    marginTop: '24px'
  };

  const primaryButtonStyle = {
    ...buttonPrimary,
    padding: '10px 20px',
    transition: 'all 0.2s ease'
  };

  const secondaryButtonStyle = {
    ...buttonCancel,
    padding: '10px 20px',
    backgroundColor: 'transparent',
    color: colors.textSecondary,
    transition: 'all 0.2s ease'
  };

  const submitErrorStyle = {
    backgroundColor: colors.errorLight,
    border: `1px solid ${colors.error}`,
    borderRadius: '6px',
    padding: '12px',
    color: colors.error,
    fontSize: '14px',
    marginBottom: '16px'
  };

  return (
    <form style={formStyle} onSubmit={handleSubmit}>
      {errors.submit && (
        <div style={submitErrorStyle}>{errors.submit}</div>
      )}

      <div style={formGroupStyle}>
        <label style={labelStyle} htmlFor="title">
          Title <span style={{ color: colors.error }}>*</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          value={formData.title}
          onChange={handleChange}
          style={errors.title ? inputErrorStyle : inputStyle}
          placeholder="Enter task title"
          disabled={submitting}
        />
        {errors.title && <div style={errorText}>{errors.title}</div>}
      </div>

      <div style={formGroupStyle}>
        <label style={labelStyle} htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          style={textareaStyle}
          placeholder="Enter task description (optional)"
          disabled={submitting}
        />
      </div>

      <div style={formGroupStyle}>
        <label style={labelStyle} htmlFor="priority">
          Priority
        </label>
        <select
          id="priority"
          name="priority"
          value={formData.priority}
          onChange={handleChange}
          style={selectStyle}
          disabled={submitting}
        >
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>
      </div>

      <div style={formGroupStyle}>
        <label style={labelStyle} htmlFor="assignee_id">
          Assignee
        </label>
        <select
          id="assignee_id"
          name="assignee_id"
          value={formData.assignee_id}
          onChange={handleChange}
          style={selectStyle}
          disabled={submitting}
        >
          <option value="">Unassigned</option>
          {teamMembers && teamMembers.map(member => (
            <option key={member.user_id || member.id} value={member.user_id || member.id}>
              {member.full_name || member.username || `User ${member.user_id || member.id}`}
            </option>
          ))}
        </select>
      </div>

      <div style={formGroupStyle}>
        <label style={labelStyle} htmlFor="due_date">
          Due Date
        </label>
        <input
          id="due_date"
          name="due_date"
          type="date"
          value={formData.due_date}
          onChange={handleChange}
          style={inputStyle}
          disabled={submitting}
        />
      </div>

      <div style={buttonContainerStyle}>
        <button
          type="button"
          style={secondaryButtonStyle}
          onClick={onCancel}
          disabled={submitting}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = colors.background;
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'transparent';
          }}
        >
          Cancel
        </button>
        <button
          type="submit"
          style={primaryButtonStyle}
          disabled={submitting}
          onMouseEnter={(e) => {
            if (!submitting) {
              e.target.style.backgroundColor = colors.primaryHover;
            }
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = colors.primary;
          }}
        >
          {submitting ? 'Saving...' : (initialData ? 'Update Task' : 'Create Task')}
        </button>
      </div>
    </form>
  );
};

export default TaskForm;
