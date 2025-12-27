import { useState, useEffect } from 'react';
import { colors } from '../config/colors.js';
import {
  modalOverlay,
  modalDialog,
  modalTitle,
  formGroup,
  label,
  input,
  textarea,
  select,
  buttonBase,
  buttonPrimary,
  buttonCancel
} from '../styles/shared.js';

const TeamForm = ({ users, onSubmit, onCancel, initialData }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [leaderId, setLeaderId] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Populate form with initial data when editing
  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setDescription(initialData.description || '');
      setLeaderId(initialData.leader_id || '');
    }
  }, [initialData]);

  const isEditMode = !!initialData;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Team name is required');
      return;
    }

    // Leader is now optional - empty teams can be created

    try {
      setSubmitting(true);
      const teamData = {
        name: name.trim(),
        description: description.trim(),
      };
      // Only include leader_id if selected
      if (leaderId) {
        teamData.leader_id = leaderId;
      }
      await onSubmit(teamData);
    } catch (err) {
      setError(err.message || `Failed to ${isEditMode ? 'update' : 'create'} team`);
    } finally {
      setSubmitting(false);
    }
  };

  // Component-specific styles
  const formContainerStyle = {
    ...modalDialog,
    maxWidth: '480px'
  };

  const titleStyle = {
    ...modalTitle,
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

  const textareaStyle = {
    ...textarea,
    minHeight: '80px'
  };

  const selectStyle = {
    ...select,
    width: '100%',
    padding: '10px 12px'
  };

  const errorStyle = {
    backgroundColor: colors.errorLight,
    color: colors.error,
    padding: '10px 12px',
    borderRadius: '6px',
    fontSize: '14px',
    marginBottom: '16px'
  };

  const buttonGroupStyle = {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '24px'
  };

  const cancelButtonStyle = {
    ...buttonCancel,
    padding: '10px 20px'
  };

  const submitButtonStyle = {
    ...buttonPrimary,
    padding: '10px 20px'
  };

  const disabledButtonStyle = {
    ...submitButtonStyle,
    opacity: 0.6,
    cursor: 'not-allowed'
  };

  // Filter users to only show active ones for leader selection
  const activeUsers = users?.filter(u => u.is_active) || [];

  return (
    <div style={modalOverlay} onClick={onCancel}>
      <div style={formContainerStyle} onClick={(e) => e.stopPropagation()}>
        <h2 style={titleStyle}>{isEditMode ? 'Edit Team' : 'Create New Team'}</h2>

        {error && <div style={errorStyle}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={formGroup}>
            <label style={labelStyle} htmlFor="teamName">Team Name *</label>
            <input
              id="teamName"
              type="text"
              style={inputStyle}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter team name"
              disabled={submitting}
            />
          </div>

          <div style={formGroup}>
            <label style={labelStyle} htmlFor="teamDescription">Description</label>
            <textarea
              id="teamDescription"
              style={textareaStyle}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter team description (optional)"
              disabled={submitting}
            />
          </div>

          <div style={formGroup}>
            <label style={labelStyle} htmlFor="teamLeader">Team Leader (Optional)</label>
            <select
              id="teamLeader"
              style={selectStyle}
              value={leaderId}
              onChange={(e) => setLeaderId(e.target.value)}
              disabled={submitting}
            >
              <option value="">No leader (empty team)</option>
              {activeUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.full_name || u.username} ({u.email})
                </option>
              ))}
            </select>
          </div>

          <div style={buttonGroupStyle}>
            <button
              type="button"
              style={cancelButtonStyle}
              onClick={onCancel}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={submitting ? disabledButtonStyle : submitButtonStyle}
              disabled={submitting}
            >
              {submitting ? (isEditMode ? 'Updating...' : 'Creating...') : (isEditMode ? 'Update Team' : 'Create Team')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TeamForm;
