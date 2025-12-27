import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLiveUpdateContext } from '../context/LiveUpdateContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { fetchAllProjects, fetchTeams, createProject } from '../services/api.js';
import { colors } from '../config/colors.js';
import { grid, buttonPrimary } from '../styles/shared.js';
import PageWrapper from '../components/PageWrapper.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import ProjectForm from '../components/ProjectForm.jsx';

const ProjectsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { onEvent } = useLiveUpdateContext();

  // Project creation state
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [teams, setTeams] = useState([]);

  // Load all projects
  const { data: projectsData, loading, error, refetch } = useAsync(() => fetchAllProjects(), []);

  // Load teams for project creation (only teams user can create projects in)
  useEffect(() => {
    const loadTeams = async () => {
      try {
        const teamsData = await fetchTeams();
        const teamsList = Array.isArray(teamsData) ? teamsData : teamsData?.teams || [];
        // For non-admins, filter to teams where user is a leader
        if (user?.is_admin) {
          setTeams(teamsList);
        } else {
          const leaderTeamIds = (user?.team_roles || [])
            .filter(r => r.role === 'LEADER')
            .map(r => r.team_id);
          setTeams(teamsList.filter(t => leaderTeamIds.includes(t.id || t._id)));
        }
      } catch (err) {
        console.error('Failed to load teams:', err);
      }
    };
    loadTeams();
  }, [user]);
  const projects = projectsData?.projects || [];

  // Subscribe to live project and team updates
  useEffect(() => {
    const unsubscribeProject = onEvent('project', () => {
      refetch();
    });

    const unsubscribeTeam = onEvent('team', () => {
      // Reload when team deleted (projects become orphaned)
      refetch();
    });

    return () => {
      unsubscribeProject();
      unsubscribeTeam();
    };
  }, [onEvent, refetch]);

  const handleProjectClick = (project) => {
    navigate(`/projects/${project.id}`);
  };

  // Handle project creation
  const handleCreateProject = async (teamId, projectData) => {
    await createProject(teamId, projectData);
    setShowProjectForm(false);
    refetch();
  };

  // Check if user can create projects (is admin or leader of at least one team)
  const canCreateProject = user?.is_admin || teams.length > 0;

  const emptyStateStyle = {
    textAlign: 'center',
    padding: '60px 20px',
    color: colors.textSecondary,
  };

  const emptyTitleStyle = {
    fontSize: '18px',
    fontWeight: 500,
    color: colors.text,
    marginBottom: '8px',
  };

  // Count orphaned projects for admin info
  const orphanedCount = projects.filter(p => p.is_orphaned).length;

  // Build subtitle based on user role
  const subtitleText = user?.is_admin
    ? `All projects across teams${orphanedCount > 0 ? ` (${orphanedCount} orphaned)` : ''}`
    : 'Projects from your teams';

  // Create button for header
  const createButton = canCreateProject ? (
    <button
      style={buttonPrimary}
      onClick={() => setShowProjectForm(true)}
    >
      + Create Project
    </button>
  ) : null;

  return (
    <>
      <PageWrapper
        loading={loading}
        error={error}
        title="Projects"
        subtitle={subtitleText}
        headerRight={createButton}
      >
        {projects.length === 0 ? (
          <div style={emptyStateStyle}>
            <h3 style={emptyTitleStyle}>No projects found</h3>
            <p>
              {user?.is_admin
                ? 'No projects have been created yet.'
                : 'You are not a member of any teams with projects.'}
            </p>
          </div>
        ) : (
          <div style={grid}>
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onClick={handleProjectClick}
              />
            ))}
          </div>
        )}
      </PageWrapper>

      {showProjectForm && (
        <ProjectForm
          teams={teams}
          onSubmit={handleCreateProject}
          onCancel={() => setShowProjectForm(false)}
        />
      )}
    </>
  );
};

export default ProjectsPage;
