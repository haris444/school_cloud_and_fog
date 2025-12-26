import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchAllUsers, activateUser, deactivateUser, changeUserRole, fetchTeams, createTeam, deleteTeam } from '../services/api.js';
import { colors, getRoleColor } from '../config/colors.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import TeamForm from '../components/TeamForm.jsx';

const AdminPage = () => {
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [users, setUsers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [showTeamForm, setShowTeamForm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);


  // Fetch data on mount
  useEffect(() => {
    const init = async () => {
      // Refresh user data to get updated is_admin status
      await refreshUser();
      await loadData();
    };
    init();
  }, [refreshUser]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [usersData, teamsData] = await Promise.all([
        fetchAllUsers(),
        fetchTeams()
      ]);
      setUsers(Array.isArray(usersData) ? usersData : usersData?.users || []);
      setTeams(Array.isArray(teamsData) ? teamsData : teamsData?.teams || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  // Handle user activation
  const handleActivateUser = async (userId) => {
    try {
      setActionLoading(`activate-${userId}`);
      await activateUser(userId);
      // Update local state
      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, is_active: true } : u
      ));
    } catch (err) {
      setError(err.message || 'Failed to activate user');
    } finally {
      setActionLoading(null);
    }
  };

  // Handle user deactivation
  const handleDeactivateUser = async (userId) => {
    if (!window.confirm('Are you sure you want to deactivate this user? They will not be able to log in.')) return;
    try {
      setActionLoading(`deactivate-${userId}`);
      await deactivateUser(userId);
      // Update local state
      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, is_active: false } : u
      ));
    } catch (err) {
      setError(err.message || 'Failed to deactivate user');
    } finally {
      setActionLoading(null);
    }
  };

  // Handle admin toggle
  const handleToggleAdmin = async (userId, currentIsAdmin) => {
    try {
      setActionLoading(`admin-${userId}`);
      await changeUserRole(userId);
      // Update local state - toggle is_admin
      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, is_admin: !currentIsAdmin } : u
      ));
    } catch (err) {
      setError(err.message || 'Failed to toggle admin status');
    } finally {
      setActionLoading(null);
    }
  };

  // Handle team creation
  const handleCreateTeam = async (teamData) => {
    try {
      await createTeam(teamData);
      setShowTeamForm(false);
      // Reload teams
      const teamsData = await fetchTeams();
      setTeams(Array.isArray(teamsData) ? teamsData : teamsData?.teams || []);
    } catch (err) {
      setError(err.message || 'Failed to create team');
    }
  };

  // Handle team deletion
  const handleDeleteTeam = async (teamId) => {
    try {
      setActionLoading(`delete-${teamId}`);
      await deleteTeam(teamId);
      // Update local state
      setTeams(prev => prev.filter(t => t.id !== teamId && t._id !== teamId));
      setDeleteConfirm(null);
    } catch (err) {
      setError(err.message || 'Failed to delete team');
    } finally {
      setActionLoading(null);
    }
  };

  // Get leader name for a team
  const getLeaderName = (team) => {
    if (team.leader_name) return team.leader_name;
    if (team.leader_id) {
      const leader = users.find(u => u.id === team.leader_id);
      return leader ? (leader.full_name || leader.username) : 'Unknown';
    }
    return 'No leader';
  };

  // Styles
  const containerStyle = {
    padding: '24px',
    maxWidth: '1400px',
    margin: '0 auto'
  };

  const pageHeaderStyle = {
    fontSize: '28px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '32px'
  };

  const sectionStyle = {
    backgroundColor: colors.surface,
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '24px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
  };

  const sectionHeaderStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  };

  const sectionTitleStyle = {
    fontSize: '20px',
    fontWeight: 600,
    color: colors.text
  };

  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse'
  };

  const thStyle = {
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

  const tdStyle = {
    padding: '12px 16px',
    borderBottom: `1px solid ${colors.border}`,
    color: colors.text,
    fontSize: '14px'
  };

  const roleBadgeStyle = (role) => ({
    display: 'inline-block',
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 500,
    color: '#ffffff',
    backgroundColor: getRoleColor(role)
  });

  const statusBadgeStyle = (isActive) => ({
    display: 'inline-block',
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 500,
    color: '#ffffff',
    backgroundColor: isActive ? colors.success : colors.error
  });

  const buttonStyle = {
    padding: '8px 16px',
    fontSize: '14px',
    fontWeight: 500,
    borderRadius: '6px',
    cursor: 'pointer',
    border: 'none',
    transition: 'background-color 0.2s ease'
  };

  const primaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: colors.primary,
    color: '#ffffff'
  };

  const successButtonStyle = {
    ...buttonStyle,
    backgroundColor: colors.success,
    color: '#ffffff'
  };

  const dangerButtonStyle = {
    ...buttonStyle,
    backgroundColor: colors.error,
    color: '#ffffff'
  };

  const selectStyle = {
    padding: '6px 10px',
    fontSize: '14px',
    border: `1px solid ${colors.border}`,
    borderRadius: '6px',
    cursor: 'pointer',
    outline: 'none'
  };

  const accessDeniedStyle = {
    textAlign: 'center',
    padding: '60px 24px'
  };

  const accessDeniedTitleStyle = {
    fontSize: '24px',
    fontWeight: 600,
    color: colors.error,
    marginBottom: '12px'
  };

  const accessDeniedTextStyle = {
    fontSize: '16px',
    color: colors.textSecondary
  };

  // Confirmation dialog styles
  const confirmOverlayStyle = {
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

  const confirmDialogStyle = {
    backgroundColor: colors.surface,
    borderRadius: '12px',
    padding: '24px',
    width: '100%',
    maxWidth: '400px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)'
  };

  const confirmTitleStyle = {
    fontSize: '18px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '12px'
  };

  const confirmTextStyle = {
    fontSize: '14px',
    color: colors.textSecondary,
    marginBottom: '24px'
  };

  const confirmButtonsStyle = {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px'
  };

  const cancelButtonStyle = {
    ...buttonStyle,
    backgroundColor: colors.background,
    color: colors.text,
    border: `1px solid ${colors.border}`
  };

  // Check if user is admin
  if (!user?.is_admin) {
    return (
      <div style={containerStyle}>
        <div style={sectionStyle}>
          <div style={accessDeniedStyle}>
            <h2 style={accessDeniedTitleStyle}>Access Denied</h2>
            <p style={accessDeniedTextStyle}>
              You do not have permission to access the admin panel.
              Only administrators can view this page.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={containerStyle}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <h1 style={pageHeaderStyle}>Admin Panel</h1>

      {error && (
        <ErrorMessage
          message={error}
          onDismiss={() => setError(null)}
        />
      )}

      {/* User Management Section */}
      <div style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <h2 style={sectionTitleStyle}>User Management</h2>
        </div>

        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Username</th>
              <th style={thStyle}>Email</th>
              <th style={thStyle}>Admin</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td style={tdStyle}>{u.username}</td>
                <td style={tdStyle}>{u.email}</td>
                <td style={tdStyle}>
                  <span style={roleBadgeStyle(u.is_admin ? 'ADMIN' : 'MEMBER')}>
                    {u.is_admin ? 'Yes' : 'No'}
                  </span>
                </td>
                <td style={tdStyle}>
                  <span style={statusBadgeStyle(u.is_active)}>
                    {u.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td style={tdStyle}>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    {/* Activate button for inactive users */}
                    {!u.is_active && (
                      <button
                        style={successButtonStyle}
                        onClick={() => handleActivateUser(u.id)}
                        disabled={actionLoading === `activate-${u.id}`}
                      >
                        {actionLoading === `activate-${u.id}` ? 'Activating...' : 'Approve'}
                      </button>
                    )}

                    {/* Deactivate button for active users (not self) */}
                    {u.is_active && u.id !== user.id && (
                      <button
                        style={dangerButtonStyle}
                        onClick={() => handleDeactivateUser(u.id)}
                        disabled={actionLoading === `deactivate-${u.id}`}
                      >
                        {actionLoading === `deactivate-${u.id}` ? 'Deactivating...' : 'Deactivate'}
                      </button>
                    )}

                    {/* Admin toggle (don't allow changing own admin status) */}
                    {u.id !== user.id && (
                      <button
                        style={u.is_admin ? dangerButtonStyle : primaryButtonStyle}
                        onClick={() => handleToggleAdmin(u.id, u.is_admin)}
                        disabled={actionLoading === `admin-${u.id}`}
                      >
                        {actionLoading === `admin-${u.id}` ? 'Updating...' : (u.is_admin ? 'Remove Admin' : 'Make Admin')}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan="5" style={{ ...tdStyle, textAlign: 'center', color: colors.textSecondary }}>
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Team Management Section */}
      <div style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <h2 style={sectionTitleStyle}>Team Management</h2>
          <button
            style={primaryButtonStyle}
            onClick={() => setShowTeamForm(true)}
          >
            Create Team
          </button>
        </div>

        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Team Name</th>
              <th style={thStyle}>Description</th>
              <th style={thStyle}>Leader</th>
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {teams.map((team) => {
              const teamId = team.id || team._id;
              return (
                <tr key={teamId}>
                  <td style={tdStyle}>{team.name}</td>
                  <td style={{ ...tdStyle, maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {team.description || '-'}
                  </td>
                  <td style={tdStyle}>{getLeaderName(team)}</td>
                  <td style={tdStyle}>
                    <button
                      style={dangerButtonStyle}
                      onClick={() => setDeleteConfirm(teamId)}
                      disabled={actionLoading === `delete-${teamId}`}
                    >
                      {actionLoading === `delete-${teamId}` ? 'Deleting...' : 'Delete'}
                    </button>
                  </td>
                </tr>
              );
            })}
            {teams.length === 0 && (
              <tr>
                <td colSpan="4" style={{ ...tdStyle, textAlign: 'center', color: colors.textSecondary }}>
                  No teams found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Team Form Modal */}
      {showTeamForm && (
        <TeamForm
          users={users}
          onSubmit={handleCreateTeam}
          onCancel={() => setShowTeamForm(false)}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirm && (
        <div style={confirmOverlayStyle} onClick={() => setDeleteConfirm(null)}>
          <div style={confirmDialogStyle} onClick={(e) => e.stopPropagation()}>
            <h3 style={confirmTitleStyle}>Delete Team</h3>
            <p style={confirmTextStyle}>
              Are you sure you want to delete this team? This action cannot be undone.
              All projects and tasks associated with this team will also be deleted.
            </p>
            <div style={confirmButtonsStyle}>
              <button
                style={cancelButtonStyle}
                onClick={() => setDeleteConfirm(null)}
              >
                Cancel
              </button>
              <button
                style={dangerButtonStyle}
                onClick={() => handleDeleteTeam(deleteConfirm)}
                disabled={actionLoading === `delete-${deleteConfirm}`}
              >
                {actionLoading === `delete-${deleteConfirm}` ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
