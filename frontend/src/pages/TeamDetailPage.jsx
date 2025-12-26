import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchTeam, fetchTeamProjects, addTeamMember, removeTeamMember, createProject, fetchAllUsers } from '../services/api.js';
import { colors, getRoleColor } from '../config/colors.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

const TeamDetailPage = () => {
  const { teamId } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const [team, setTeam] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // For adding members
  const [showAddMember, setShowAddMember] = useState(false);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [addingMember, setAddingMember] = useState(false);

  // For creating projects
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [creatingProject, setCreatingProject] = useState(false);

  // Check if current user is a leader of this team
  const isLeader = user?.team_roles?.some(
    (role) => role.team_id === teamId && role.role === 'LEADER'
  ) || user?.is_admin;

  useEffect(() => {
    const loadTeamData = async () => {
      try {
        setLoading(true);
        setError(null);
        // Refresh user data to get updated team_roles
        await refreshUser();
        const [teamData, projectsData] = await Promise.all([
          fetchTeam(teamId),
          fetchTeamProjects(teamId),
        ]);
        setTeam(teamData);
        setProjects(projectsData);
      } catch (err) {
        setError(err.message || 'Failed to load team details');
      } finally {
        setLoading(false);
      }
    };

    loadTeamData();
  }, [teamId, refreshUser]);

  const handleAddMemberClick = async () => {
    if (!showAddMember) {
      try {
        const users = await fetchAllUsers();
        // Filter out users who are already members
        const memberIds = team.members?.map((m) => m.user_id || m.id) || [];
        const available = users.filter((u) => !memberIds.includes(u.id) && u.is_active);
        setAvailableUsers(available);
      } catch (err) {
        setError('Failed to load users');
        return;
      }
    }
    setShowAddMember(!showAddMember);
    setSelectedUserId('');
  };

  const handleAddMember = async () => {
    if (!selectedUserId) return;
    try {
      setAddingMember(true);
      await addTeamMember(teamId, selectedUserId);
      // Reload team data
      const teamData = await fetchTeam(teamId);
      setTeam(teamData);
      setShowAddMember(false);
      setSelectedUserId('');
    } catch (err) {
      setError(err.message || 'Failed to add member');
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Are you sure you want to remove this member?')) return;
    try {
      await removeTeamMember(teamId, userId);
      // Reload team data
      const teamData = await fetchTeam(teamId);
      setTeam(teamData);
    } catch (err) {
      setError(err.message || 'Failed to remove member');
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!projectName.trim()) return;
    try {
      setCreatingProject(true);
      await createProject(teamId, {
        name: projectName,
        description: projectDescription,
      });
      // Reload projects
      const projectsData = await fetchTeamProjects(teamId);
      setProjects(projectsData);
      setShowCreateProject(false);
      setProjectName('');
      setProjectDescription('');
    } catch (err) {
      setError(err.message || 'Failed to create project');
    } finally {
      setCreatingProject(false);
    }
  };

  // Styles
  const pageStyle = {
    maxWidth: '1000px',
    margin: '0 auto',
  };

  const backLinkStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    color: colors.primary,
    textDecoration: 'none',
    fontSize: '14px',
    marginBottom: '16px',
  };

  const headerStyle = {
    backgroundColor: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: '8px',
    padding: '24px',
    marginBottom: '24px',
  };

  const titleStyle = {
    fontSize: '28px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '8px',
  };

  const descriptionStyle = {
    fontSize: '14px',
    color: colors.textSecondary,
    lineHeight: '1.5',
  };

  const sectionStyle = {
    backgroundColor: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: '8px',
    padding: '20px',
    marginBottom: '20px',
  };

  const sectionHeaderStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  };

  const sectionTitleStyle = {
    fontSize: '18px',
    fontWeight: 600,
    color: colors.text,
  };

  const buttonStyle = {
    padding: '8px 16px',
    fontSize: '14px',
    fontWeight: 500,
    backgroundColor: colors.primary,
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  };

  const secondaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: colors.surface,
    color: colors.text,
    border: `1px solid ${colors.border}`,
  };

  const dangerButtonStyle = {
    ...buttonStyle,
    backgroundColor: colors.error,
    padding: '4px 10px',
    fontSize: '12px',
  };

  const memberListStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  };

  const memberItemStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px',
    backgroundColor: colors.background,
    borderRadius: '6px',
  };

  const memberInfoStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  };

  const memberNameStyle = {
    fontSize: '14px',
    fontWeight: 500,
    color: colors.text,
  };

  const roleBadgeStyle = (role) => ({
    fontSize: '11px',
    fontWeight: 600,
    padding: '3px 8px',
    borderRadius: '9999px',
    backgroundColor: getRoleColor(role),
    color: '#ffffff',
    textTransform: 'uppercase',
  });

  const projectListStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  };

  const projectItemStyle = {
    display: 'block',
    padding: '16px',
    backgroundColor: colors.background,
    borderRadius: '6px',
    textDecoration: 'none',
    transition: 'background-color 0.2s',
  };

  const projectNameStyle = {
    fontSize: '16px',
    fontWeight: 500,
    color: colors.text,
    marginBottom: '4px',
  };

  const projectDescStyle = {
    fontSize: '13px',
    color: colors.textSecondary,
  };

  const formContainerStyle = {
    marginTop: '16px',
    padding: '16px',
    backgroundColor: colors.background,
    borderRadius: '6px',
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 12px',
    fontSize: '14px',
    border: `1px solid ${colors.border}`,
    borderRadius: '6px',
    marginBottom: '12px',
    boxSizing: 'border-box',
  };

  const selectStyle = {
    ...inputStyle,
    cursor: 'pointer',
  };

  const formButtonsStyle = {
    display: 'flex',
    gap: '8px',
  };

  const emptyStyle = {
    color: colors.textMuted,
    fontSize: '14px',
    textAlign: 'center',
    padding: '20px',
  };

  if (loading) {
    return (
      <div style={pageStyle}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!team) {
    return (
      <div style={pageStyle}>
        <ErrorMessage message="Team not found" />
        <Link to="/teams" style={backLinkStyle}>Back to Teams</Link>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <Link to="/teams" style={backLinkStyle}>
        &larr; Back to Teams
      </Link>

      {error && (
        <ErrorMessage message={error} onDismiss={() => setError(null)} />
      )}

      <div style={headerStyle}>
        <h1 style={titleStyle}>{team.name}</h1>
        <p style={descriptionStyle}>
          {team.description || 'No description provided'}
        </p>
      </div>

      {/* Members Section */}
      <div style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <h2 style={sectionTitleStyle}>Members ({team.members?.length || 0})</h2>
          {isLeader && (
            <button style={buttonStyle} onClick={handleAddMemberClick}>
              {showAddMember ? 'Cancel' : 'Add Member'}
            </button>
          )}
        </div>

        {showAddMember && (
          <div style={formContainerStyle}>
            <select
              style={selectStyle}
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
            >
              <option value="">Select a user to add</option>
              {availableUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.username} ({u.email})
                </option>
              ))}
            </select>
            <div style={formButtonsStyle}>
              <button
                style={buttonStyle}
                onClick={handleAddMember}
                disabled={!selectedUserId || addingMember}
              >
                {addingMember ? 'Adding...' : 'Add'}
              </button>
            </div>
          </div>
        )}

        {team.members && team.members.length > 0 ? (
          <div style={memberListStyle}>
            {team.members.map((member) => (
              <div key={member.user_id || member.id} style={memberItemStyle}>
                <div style={memberInfoStyle}>
                  <span style={memberNameStyle}>
                    {member.username || `User ${member.user_id}`}
                  </span>
                  <span style={roleBadgeStyle(member.role || 'MEMBER')}>
                    {member.role || 'MEMBER'}
                  </span>
                </div>
                {isLeader && member.role !== 'LEADER' && (
                  <button
                    style={dangerButtonStyle}
                    onClick={() => handleRemoveMember(member.user_id || member.id)}
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p style={emptyStyle}>No members in this team</p>
        )}
      </div>

      {/* Projects Section */}
      <div style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <h2 style={sectionTitleStyle}>Projects ({projects.length})</h2>
          {isLeader && (
            <button
              style={buttonStyle}
              onClick={() => setShowCreateProject(!showCreateProject)}
            >
              {showCreateProject ? 'Cancel' : 'Create Project'}
            </button>
          )}
        </div>

        {showCreateProject && (
          <form style={formContainerStyle} onSubmit={handleCreateProject}>
            <input
              type="text"
              style={inputStyle}
              placeholder="Project name"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              required
            />
            <input
              type="text"
              style={inputStyle}
              placeholder="Project description (optional)"
              value={projectDescription}
              onChange={(e) => setProjectDescription(e.target.value)}
            />
            <div style={formButtonsStyle}>
              <button
                type="submit"
                style={buttonStyle}
                disabled={creatingProject}
              >
                {creatingProject ? 'Creating...' : 'Create'}
              </button>
            </div>
          </form>
        )}

        {projects.length > 0 ? (
          <div style={projectListStyle}>
            {projects.map((project) => (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                style={projectItemStyle}
              >
                <div style={projectNameStyle}>{project.name}</div>
                {project.description && (
                  <div style={projectDescStyle}>{project.description}</div>
                )}
              </Link>
            ))}
          </div>
        ) : (
          <p style={emptyStyle}>No projects in this team</p>
        )}
      </div>
    </div>
  );
};

export default TeamDetailPage;
