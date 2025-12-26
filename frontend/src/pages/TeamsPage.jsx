import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchTeams } from '../services/api.js';
import { colors } from '../config/colors.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import TeamCard from '../components/TeamCard.jsx';

const TeamsPage = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  useEffect(() => {
    const loadTeams = async () => {
      try {
        setLoading(true);
        setError(null);
        // Refresh user data to get updated team_roles before fetching teams
        await refreshUser();
        const data = await fetchTeams();
        setTeams(data);
      } catch (err) {
        setError(err.message || 'Failed to load teams');
      } finally {
        setLoading(false);
      }
    };

    loadTeams();
  }, [refreshUser]);

  const handleTeamClick = (team) => {
    navigate(`/teams/${team.id}`);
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
        <h1 style={titleStyle}>Teams</h1>
        <p style={subtitleStyle}>
          View and manage your teams
        </p>
      </div>

      {error && (
        <ErrorMessage message={error} onDismiss={() => setError(null)} />
      )}

      {teams.length === 0 ? (
        <div style={emptyStateStyle}>
          <h3 style={emptyTitleStyle}>No teams found</h3>
          <p>You are not a member of any teams yet.</p>
        </div>
      ) : (
        <div style={gridStyle}>
          {teams.map((team) => (
            <TeamCard
              key={team.id}
              team={team}
              onClick={handleTeamClick}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TeamsPage;
