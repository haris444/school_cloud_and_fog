import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLiveUpdateContext } from '../context/LiveUpdateContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { fetchTeams } from '../services/api.js';
import { colors } from '../config/colors.js';
import { grid } from '../styles/shared.js';
import PageWrapper from '../components/PageWrapper.jsx';
import TeamCard from '../components/TeamCard.jsx';

const TeamsPage = () => {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const { onEvent } = useLiveUpdateContext();

  // Load teams with user refresh
  const { data: teamsData, loading, error, refetch } = useAsync(async () => {
    // Refresh user data to get updated team_roles before fetching teams
    await refreshUser();
    return fetchTeams();
  }, [refreshUser]);
  const teams = teamsData || [];

  // Subscribe to live team, project, and member updates
  useEffect(() => {
    const unsubscribeTeam = onEvent('team', () => {
      refetch();
    });

    const unsubscribeProject = onEvent('project', () => {
      refetch();
    });

    const unsubscribeMember = onEvent('member', () => {
      refetch();
    });

    return () => {
      unsubscribeTeam();
      unsubscribeProject();
      unsubscribeMember();
    };
  }, [onEvent, refetch]);

  const handleTeamClick = (team) => {
    navigate(`/teams/${team.id}`);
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

  return (
    <PageWrapper loading={loading} error={error} title="Teams" subtitle="View and manage your teams">
      {teams.length === 0 ? (
        <div style={emptyStateStyle}>
          <h3 style={emptyTitleStyle}>No teams found</h3>
          <p>You are not a member of any teams yet.</p>
        </div>
      ) : (
        <div style={grid}>
          {teams.map((team) => (
            <TeamCard
              key={team.id}
              team={team}
              onClick={handleTeamClick}
            />
          ))}
        </div>
      )}
    </PageWrapper>
  );
};

export default TeamsPage;
