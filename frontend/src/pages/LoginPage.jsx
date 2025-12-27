import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { colors } from '../config/colors.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import {
  containerCentered,
  authCard,
  authTitle,
  authSubtitle,
  label,
  input,
  buttonFullWidth,
  link,
  authFooter
} from '../styles/shared.js';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(username, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  // Unique styles not in shared.js
  const containerStyle = {
    ...containerCentered,
    padding: '20px'
  };

  const formStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  };

  const labelStyle = {
    ...label,
    marginBottom: '6px'
  };

  const inputStyle = {
    ...input,
    padding: '12px 16px',
    borderRadius: '8px',
    transition: 'border-color 0.2s ease'
  };

  const buttonStyle = {
    ...buttonFullWidth,
    borderRadius: '8px',
    cursor: loading ? 'not-allowed' : 'pointer',
    opacity: loading ? 0.7 : 1
  };

  return (
    <div style={containerStyle}>
      <div style={authCard}>
        <h1 style={authTitle}>Welcome Back</h1>
        <p style={authSubtitle}>Sign in to your account</p>

        {error && (
          <ErrorMessage
            message={error}
            onDismiss={() => setError(null)}
          />
        )}

        <form style={formStyle} onSubmit={handleSubmit}>
          <div>
            <label style={labelStyle} htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              style={inputStyle}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              required
              disabled={loading}
            />
          </div>

          <div>
            <label style={labelStyle} htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              style={inputStyle}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            style={buttonStyle}
            disabled={loading}
            onMouseOver={(e) => !loading && (e.target.style.backgroundColor = colors.primaryHover)}
            onMouseOut={(e) => !loading && (e.target.style.backgroundColor = colors.primary)}
          >
            {loading ? <LoadingSpinner size="sm" /> : 'Sign In'}
          </button>
        </form>

        <div style={authFooter}>
          Don't have an account?{' '}
          <Link to="/signup" style={link}>Sign up</Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
