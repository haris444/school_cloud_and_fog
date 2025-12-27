import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchAllUsers, activateUser, deactivateUser, changeUserRole, fetchTeams, createTeam, deleteTeam, fetchAllProjects, createProject, reassignProjectTeam } from '../services/api.js';
import { colors, getRoleColor } from '../config/colors.js';
import { containerWide, section, sectionHeader, sectionTitle, buttonBase, buttonPrimary, buttonDanger, buttonSuccess, buttonCancel, table, th, td, modalOverlay, modalDialog, modalTitle, modalText, modalButtons, select, accessDenied, accessDeniedTitle, accessDeniedText } from '../styles/shared.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import TeamForm from '../components/TeamForm.jsx';
import ProjectForm from '../components/ProjectForm.jsx';
import Pagination from '../components/Pagination.jsx';

const ITEMS_PER_PAGE = 10;

const AdminPage = () => {
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [users, setUsers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showTeamForm, setShowTeamForm] = useState(false);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const [projectReassign, setProjectReassign] = useState(null); // { projectId, currentTeamId }

  // Pagination state
  const [usersPage, setUsersPage] = useState(1);
  const [teamsPage, setTeamsPage] = useState(1);
  const [projectsPage, setProjectsPage] = useState(1);

  // Helper to paginate arrays
  const paginate = (items, page) =>
    items.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);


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
      const [usersData, teamsData, projectsData] = await Promise.all([
        fetchAllUsers(),
        fetchTeams(),
        fetchAllProjects()
      ]);
      setUsers(Array.isArray(usersData) ? usersData : usersData?.users || []);
      setTeams(Array.isArray(teamsData) ? teamsData : teamsData?.teams || []);
      setProjects(Array.isArray(projectsData) ? projectsData : projectsData?.projects || []);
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

  // Handle project creation
  const handleCreateProject = async (teamId, projectData) => {
    try {
      await createProject(teamId, projectData);
      setShowProjectForm(false);
      // Reload projects
      const projectsData = await fetchAllProjects();
      setProjects(Array.isArray(projectsData) ? projectsData : projectsData?.projects || []);
    } catch (err) {
      setError(err.message || 'Failed to create project');
    }
  };

  // Handle team deletion
  const handleDeleteTeam = async (teamId) => {
    try {
      setActionLoading(`delete-${teamId}`);
      await deleteTeam(teamId);
      // Update local state
      const newTeams = teams.filter(t => t.id !== teamId && t._id !== teamId);
      setTeams(newTeams);
      // Reset to page 1 if current page becomes empty
      const maxPage = Math.ceil(newTeams.length / ITEMS_PER_PAGE);
      if (teamsPage > maxPage && maxPage > 0) setTeamsPage(maxPage);
      setDeleteConfirm(null);
    } catch (err) {
      setError(err.message || 'Failed to delete team');
    } finally {
      setActionLoading(null);
    }
  };

  // Handle project team reassignment
  const handleReassignProject = async (projectId, newTeamId) => {
    try {
      setActionLoading(`reassign-${projectId}`);
      await reassignProjectTeam(projectId, newTeamId || null);
      // Update local state
      setProjects(prev => prev.map(p => {
        const pId = p.id || p._id;
        if (pId === projectId) {
          return { ...p, team_id: newTeamId || null };
        }
        return p;
      }));
      setProjectReassign(null);
    } catch (err) {
      setError(err.message || 'Failed to reassign project');
    } finally {
      setActionLoading(null);
    }
  };

  // Get team name by ID
  const getTeamName = (teamId) => {
    if (!teamId) return 'No Team (Orphaned)';
    const team = teams.find(t => (t.id || t._id) === teamId);
    return team ? team.name : 'Unknown Team';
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

  // Unique styles (not in shared.js)
  const pageHeaderStyle = {
    fontSize: '28px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '32px'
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

  // Check if user is admin
  if (!user?.is_admin) {
    return (
      <div style={containerWide}>
        <div style={section}>
          <div style={accessDenied}>
            <h2 style={accessDeniedTitle}>Access Denied</h2>
            <p style={accessDeniedText}>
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
      <div style={containerWide}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div style={containerWide}>
      <h1 style={pageHeaderStyle}>Admin Panel</h1>

      {error && (
        <ErrorMessage
          message={error}
          onDismiss={() => setError(null)}
        />
      )}

      {/* User Management Section */}
      <div style={section}>
        <div style={sectionHeader}>
          <h2 style={sectionTitle}>User Management</h2>
        </div>

        <table style={table}>
          <thead>
            <tr>
              <th style={th}>Username</th>
              <th style={th}>Email</th>
              <th style={th}>Admin</th>
              <th style={th}>Status</th>
              <th style={th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginate(users, usersPage).map((u) => (
              <tr key={u.id}>
                <td style={td}>{u.username}</td>
                <td style={td}>{u.email}</td>
                <td style={td}>
                  <span style={roleBadgeStyle(u.is_admin ? 'ADMIN' : 'MEMBER')}>
                    {u.is_admin ? 'Yes' : 'No'}
                  </span>
                </td>
                <td style={td}>
                  <span style={statusBadgeStyle(u.is_active)}>
                    {u.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td style={td}>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    {/* Activate button for inactive users */}
                    {!u.is_active && (
                      <button
                        style={buttonSuccess}
                        onClick={() => handleActivateUser(u.id)}
                        disabled={actionLoading === `activate-${u.id}`}
                      >
                        {actionLoading === `activate-${u.id}` ? 'Activating...' : 'Approve'}
                      </button>
                    )}

                    {/* Deactivate button for active users (not self) */}
                    {u.is_active && u.id !== user.id && (
                      <button
                        style={buttonDanger}
                        onClick={() => handleDeactivateUser(u.id)}
                        disabled={actionLoading === `deactivate-${u.id}`}
                      >
                        {actionLoading === `deactivate-${u.id}` ? 'Deactivating...' : 'Deactivate'}
                      </button>
                    )}

                    {/* Admin toggle (don't allow changing own admin status) */}
                    {u.id !== user.id && (
                      <button
                        style={u.is_admin ? buttonDanger : buttonPrimary}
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
                <td colSpan="5" style={{ ...td, textAlign: 'center', color: colors.textSecondary }}>
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <Pagination
          currentPage={usersPage}
          totalItems={users.length}
          itemsPerPage={ITEMS_PER_PAGE}
          onPageChange={setUsersPage}
        />
      </div>

      {/* Team Management Section */}
      <div style={section}>
        <div style={sectionHeader}>
          <h2 style={sectionTitle}>Team Management</h2>
          <button
            style={buttonPrimary}
            onClick={() => setShowTeamForm(true)}
          >
            Create Team
          </button>
        </div>

        <table style={table}>
          <thead>
            <tr>
              <th style={th}>Team Name</th>
              <th style={th}>Description</th>
              <th style={th}>Leader</th>
              <th style={th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginate(teams, teamsPage).map((team) => {
              const teamId = team.id || team._id;
              return (
                <tr key={teamId}>
                  <td style={td}>{team.name}</td>
                  <td style={{ ...td, maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {team.description || '-'}
                  </td>
                  <td style={td}>{getLeaderName(team)}</td>
                  <td style={td}>
                    <button
                      style={buttonDanger}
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
                <td colSpan="4" style={{ ...td, textAlign: 'center', color: colors.textSecondary }}>
                  No teams found
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <Pagination
          currentPage={teamsPage}
          totalItems={teams.length}
          itemsPerPage={ITEMS_PER_PAGE}
          onPageChange={setTeamsPage}
        />
      </div>

      {/* Project Management Section */}
      <div style={section}>
        <div style={sectionHeader}>
          <h2 style={sectionTitle}>Project Management</h2>
          <button
            style={buttonPrimary}
            onClick={() => setShowProjectForm(true)}
          >
            Create Project
          </button>
        </div>

        <table style={table}>
          <thead>
            <tr>
              <th style={th}>Project Name</th>
              <th style={th}>Description</th>
              <th style={th}>Team</th>
              <th style={th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginate(projects, projectsPage).map((project) => {
              const projectId = project.id || project._id;
              const isOrphaned = !project.team_id;
              return (
                <tr key={projectId}>
                  <td style={td}>{project.name}</td>
                  <td style={{ ...td, maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {project.description || '-'}
                  </td>
                  <td style={td}>
                    <span style={{
                      display: 'inline-block',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: 500,
                      color: isOrphaned ? '#92400e' : colors.text,
                      backgroundColor: isOrphaned ? '#fef3c7' : colors.background
                    }}>
                      {getTeamName(project.team_id)}
                    </span>
                  </td>
                  <td style={td}>
                    {projectReassign?.projectId === projectId ? (
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <select
                          style={select}
                          value={projectReassign.newTeamId || ''}
                          onChange={(e) => setProjectReassign({ ...projectReassign, newTeamId: e.target.value })}
                        >
                          <option value="">No Team (Orphaned)</option>
                          {teams.map((team) => (
                            <option key={team.id || team._id} value={team.id || team._id}>
                              {team.name}
                            </option>
                          ))}
                        </select>
                        <button
                          style={buttonSuccess}
                          onClick={() => handleReassignProject(projectId, projectReassign.newTeamId)}
                          disabled={actionLoading === `reassign-${projectId}`}
                        >
                          {actionLoading === `reassign-${projectId}` ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          style={buttonCancel}
                          onClick={() => setProjectReassign(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        style={buttonPrimary}
                        onClick={() => setProjectReassign({ projectId, newTeamId: project.team_id || '' })}
                      >
                        Reassign
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {projects.length === 0 && (
              <tr>
                <td colSpan="4" style={{ ...td, textAlign: 'center', color: colors.textSecondary }}>
                  No projects found
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <Pagination
          currentPage={projectsPage}
          totalItems={projects.length}
          itemsPerPage={ITEMS_PER_PAGE}
          onPageChange={setProjectsPage}
        />
      </div>

      {/* Team Form Modal */}
      {showTeamForm && (
        <TeamForm
          users={users}
          onSubmit={handleCreateTeam}
          onCancel={() => setShowTeamForm(false)}
        />
      )}

      {/* Project Form Modal */}
      {showProjectForm && (
        <ProjectForm
          teams={teams}
          onSubmit={handleCreateProject}
          onCancel={() => setShowProjectForm(false)}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirm && (
        <div style={modalOverlay} onClick={() => setDeleteConfirm(null)}>
          <div style={modalDialog} onClick={(e) => e.stopPropagation()}>
            <h3 style={modalTitle}>Delete Team</h3>
            <p style={modalText}>
              Are you sure you want to delete this team? This action cannot be undone.
              Projects will become orphaned and can be reassigned to other teams.
            </p>
            <div style={modalButtons}>
              <button
                style={buttonCancel}
                onClick={() => setDeleteConfirm(null)}
              >
                Cancel
              </button>
              <button
                style={buttonDanger}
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
