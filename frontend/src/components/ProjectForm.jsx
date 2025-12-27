import { useState } from 'react';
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
  buttonPrimary,
  buttonCancel
} from '../styles/shared.js';

/**
 * Modal form for creating a new project.
 *
 * @param {Object} props
 * @param {Array} props.teams - Array of teams to select from
 * @param {Function} props.onSubmit - Callback with (teamId, { name, description })
 * @param {Function} props.onCancel - Callback to close modal
 */
const ProjectForm = ({ teams, onSubmit, onCancel }) => {
  const [teamId, setTeamId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!teamId) {
      setError('Please select a team');
      return;
    }

    if (!name.trim()) {
      setError('Project name is required');
      return;
    }

    try {
      setSubmitting(true);
      await onSubmit(teamId, {
        name: name.trim(),
        description: description.trim() || undefined
      });
    } catch (err) {
      setError(err.message || 'Failed to create project');
    } finally {
      setSubmitting(false);
    }
  };

  // Styles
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

  return (
    <div style={modalOverlay} onClick={onCancel}>
      <div style={formContainerStyle} onClick={(e) => e.stopPropagation()}>
        <h2 style={titleStyle}>Create New Project</h2>

        {error && <div style={errorStyle}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={formGroup}>
            <label style={labelStyle} htmlFor="projectTeam">Team *</label>
            <select
              id="projectTeam"
              style={selectStyle}
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
              disabled={submitting}
            >
              <option value="">Select a team</option>
              {teams.map((team) => (
                <option key={team.id || team._id} value={team.id || team._id}>
                  {team.name}
                </option>
              ))}
            </select>
          </div>

          <div style={formGroup}>
            <label style={labelStyle} htmlFor="projectName">Project Name *</label>
            <input
              id="projectName"
              type="text"
              style={inputStyle}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter project name"
              disabled={submitting}
            />
          </div>

          <div style={formGroup}>
            <label style={labelStyle} htmlFor="projectDescription">Description</label>
            <textarea
              id="projectDescription"
              style={textareaStyle}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter project description (optional)"
              disabled={submitting}
            />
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
              {submitting ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectForm;
