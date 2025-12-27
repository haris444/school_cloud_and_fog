import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLiveUpdateContext } from '../context/LiveUpdateContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { fetchAllProjects } from '../services/api.js';
import { colors } from '../config/colors.js';
import { grid } from '../styles/shared.js';
import PageWrapper from '../components/PageWrapper.jsx';
import ProjectCard from '../components/ProjectCard.jsx';

const ProjectsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { onEvent } = useLiveUpdateContext();

  // Load all projects
  const { data: projectsData, loading, error, refetch } = useAsync(() => fetchAllProjects(), []);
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

  return (
    <PageWrapper loading={loading} error={error} title="Projects" subtitle={subtitleText}>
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
  );
};

export default ProjectsPage;
