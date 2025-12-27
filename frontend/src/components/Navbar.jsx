import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { colors } from '../config/colors.js';
import useWindowSize from '../hooks/useWindowSize.js';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { isMobile } = useWindowSize();
  const [menuOpen, setMenuOpen] = useState(false);
  const isAdmin = user?.is_admin;

  const navStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 24px',
    height: '60px',
    backgroundColor: colors.primary,
    color: '#ffffff',
    position: 'relative'
  };

  const brandStyle = {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#ffffff',
    textDecoration: 'none'
  };

  const navLinksStyle = {
    display: isMobile ? 'none' : 'flex',
    gap: '24px',
    alignItems: 'center'
  };

  const mobileMenuStyle = {
    display: menuOpen ? 'flex' : 'none',
    flexDirection: 'column',
    position: 'absolute',
    top: '60px',
    left: 0,
    right: 0,
    backgroundColor: colors.primary,
    padding: '16px 24px',
    gap: '12px',
    zIndex: 1000,
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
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

  const mobileLinkStyle = {
    ...linkStyle,
    display: 'block',
    padding: '12px',
    backgroundColor: colors.primaryHover,
    borderRadius: '6px',
    textAlign: 'center'
  };

  const rightSectionStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  };

  const usernameStyle = {
    fontSize: '14px',
    color: '#ffffff',
    display: isMobile ? 'none' : 'block'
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

  const hamburgerStyle = {
    display: isMobile ? 'flex' : 'none',
    flexDirection: 'column',
    gap: '4px',
    cursor: 'pointer',
    padding: '8px',
    marginRight: '8px'
  };

  const hamburgerLineStyle = {
    width: '20px',
    height: '2px',
    backgroundColor: '#ffffff',
    transition: 'transform 0.2s'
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
        <Link to="/projects" style={linkStyle}>Projects</Link>
        <Link to="/my-tasks" style={linkStyle}>My Tasks</Link>
        {isAdmin && <Link to="/admin" style={linkStyle}>Admin</Link>}
      </div>

      <div style={rightSectionStyle}>
        <span style={usernameStyle}>{user?.username}</span>

        <div style={hamburgerStyle} onClick={() => setMenuOpen(!menuOpen)}>
          <div style={hamburgerLineStyle}></div>
          <div style={hamburgerLineStyle}></div>
          <div style={hamburgerLineStyle}></div>
        </div>

        <button style={logoutButtonStyle} onClick={handleLogout}>
          Logout
        </button>
      </div>

      {isMobile && (
        <div style={mobileMenuStyle}>
          <Link to="/dashboard" style={mobileLinkStyle} onClick={() => setMenuOpen(false)}>Dashboard</Link>
          <Link to="/teams" style={mobileLinkStyle} onClick={() => setMenuOpen(false)}>Teams</Link>
          <Link to="/projects" style={mobileLinkStyle} onClick={() => setMenuOpen(false)}>Projects</Link>
          <Link to="/my-tasks" style={mobileLinkStyle} onClick={() => setMenuOpen(false)}>My Tasks</Link>
          {isAdmin && <Link to="/admin" style={mobileLinkStyle} onClick={() => setMenuOpen(false)}>Admin</Link>}
          <div style={{ ...mobileLinkStyle, backgroundColor: 'transparent', color: colors.primaryLight }}>
            {user?.username}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
