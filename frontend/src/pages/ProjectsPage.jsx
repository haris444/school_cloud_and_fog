import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLiveUpdateContext } from '../context/LiveUpdateContext.jsx';
import { fetchAllProjects } from '../services/api.js';
import { colors } from '../config/colors.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import ProjectCard from '../components/ProjectCard.jsx';

const ProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { onEvent } = useLiveUpdateContext();

  // Reload projects data
  const reloadProjects = useCallback(async () => {
    try {
      const data = await fetchAllProjects();
      setProjects(data.projects || []);
    } catch (err) {
      console.error('Failed to reload projects:', err);
    }
  }, []);

  useEffect(() => {
    const loadProjects = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchAllProjects();
        setProjects(data.projects || []);
      } catch (err) {
        setError(err.message || 'Failed to load projects');
      } finally {
        setLoading(false);
      }
    };

    loadProjects();
  }, []);

  // Subscribe to live project and team updates
  useEffect(() => {
    const unsubscribeProject = onEvent('project', () => {
      reloadProjects();
    });

    const unsubscribeTeam = onEvent('team', () => {
      // Reload when team deleted (projects become orphaned)
      reloadProjects();
    });

    return () => {
      unsubscribeProject();
      unsubscribeTeam();
    };
  }, [onEvent, reloadProjects]);

  const handleProjectClick = (project) => {
    navigate(`/projects/${project.id}`);
  };

  const pageStyle = {
    maxWidth: '1200px',
    margin: '0 auto',
  };

  const headerStyle = {
    marginBottom: '24px',
  };

  const titleStyle = {
    fontSize: '28px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '8px',
  };

  const subtitleStyle = {
    fontSize: '14px',
    color: colors.textSecondary,
  };

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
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

  if (loading) {
    return (
      <div style={pageStyle}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <div style={headerStyle}>
        <h1 style={titleStyle}>Projects</h1>
        <p style={subtitleStyle}>
          {user?.is_admin
            ? `All projects across teams${orphanedCount > 0 ? ` (${orphanedCount} orphaned)` : ''}`
            : 'Projects from your teams'}
        </p>
      </div>

      {error && (
        <ErrorMessage message={error} onDismiss={() => setError(null)} />
      )}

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
        <div style={gridStyle}>
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onClick={handleProjectClick}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectsPage;
