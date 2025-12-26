import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { colors } from '../config/colors.js';

const Navbar = () => {
  const { user, logout } = useAuth();
  const isAdmin = user?.is_admin;

  const navStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 24px',
    height: '60px',
    backgroundColor: colors.primary,
    color: '#ffffff'
  };

  const brandStyle = {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#ffffff',
    textDecoration: 'none'
  };

  const navLinksStyle = {
    display: 'flex',
    gap: '24px',
    alignItems: 'center'
  };

  const linkStyle = {
    color: '#ffffff',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: '500',
    padding: '8px 12px',
    borderRadius: '4px',
    transition: 'background-color 0.2s'
  };

  const rightSectionStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  };

  const usernameStyle = {
    fontSize: '14px',
    color: '#ffffff'
  };

  const logoutButtonStyle = {
    backgroundColor: 'transparent',
    border: '1px solid #ffffff',
    color: '#ffffff',
    padding: '6px 12px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'background-color 0.2s'
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <nav style={navStyle}>
      <Link to="/" style={brandStyle}>PMS</Link>

      <div style={navLinksStyle}>
        <Link to="/dashboard" style={linkStyle}>Dashboard</Link>
        <Link to="/teams" style={linkStyle}>Teams</Link>
        <Link to="/my-tasks" style={linkStyle}>My Tasks</Link>
        {isAdmin && <Link to="/admin" style={linkStyle}>Admin</Link>}
      </div>

      <div style={rightSectionStyle}>
        <span style={usernameStyle}>{user?.username}</span>
        <button style={logoutButtonStyle} onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
