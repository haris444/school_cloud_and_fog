import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { signup as apiSignup } from '../services/api.js';
import { colors } from '../config/colors.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

const SignupPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    firstName: '',
    lastName: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await apiSignup({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        first_name: formData.firstName,
        last_name: formData.lastName
      });
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  // Styles
  const containerStyle = {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    padding: '20px'
  };

  const formContainerStyle = {
    backgroundColor: colors.surface,
    borderRadius: '12px',
    padding: '40px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    width: '100%',
    maxWidth: '450px'
  };

  const titleStyle = {
    fontSize: '28px',
    fontWeight: 600,
    color: colors.text,
    textAlign: 'center',
    marginBottom: '8px'
  };

  const subtitleStyle = {
    fontSize: '14px',
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: '32px'
  };

  const formStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  };

  const rowStyle = {
    display: 'flex',
    gap: '16px'
  };

  const fieldStyle = {
    flex: 1
  };

  const labelStyle = {
    fontSize: '14px',
    fontWeight: 500,
    color: colors.text,
    marginBottom: '6px',
    display: 'block'
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 16px',
    fontSize: '14px',
    border: `1px solid ${colors.border}`,
    borderRadius: '8px',
    outline: 'none',
    transition: 'border-color 0.2s ease',
    boxSizing: 'border-box'
  };

  const buttonStyle = {
    width: '100%',
    padding: '12px 16px',
    fontSize: '16px',
    fontWeight: 500,
    color: '#ffffff',
    backgroundColor: colors.primary,
    border: 'none',
    borderRadius: '8px',
    cursor: loading ? 'not-allowed' : 'pointer',
    opacity: loading ? 0.7 : 1,
    transition: 'background-color 0.2s ease'
  };

  const linkContainerStyle = {
    textAlign: 'center',
    marginTop: '24px'
  };

  const linkTextStyle = {
    fontSize: '14px',
    color: colors.textSecondary
  };

  const linkStyle = {
    color: colors.primary,
    textDecoration: 'none',
    fontWeight: 500
  };

  const successContainerStyle = {
    backgroundColor: colors.successLight,
    border: `1px solid ${colors.success}`,
    borderRadius: '8px',
    padding: '20px',
    textAlign: 'center'
  };

  const successTitleStyle = {
    fontSize: '18px',
    fontWeight: 600,
    color: colors.success,
    marginBottom: '8px'
  };

  const successMessageStyle = {
    fontSize: '14px',
    color: colors.text,
    marginBottom: '16px'
  };

  // Success state
  if (success) {
    return (
      <div style={containerStyle}>
        <div style={formContainerStyle}>
          <div style={successContainerStyle}>
            <h2 style={successTitleStyle}>Account Created!</h2>
            <p style={successMessageStyle}>
              Account created, pending admin approval
            </p>
            <Link to="/login" style={{ ...linkStyle, fontSize: '16px' }}>
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <div style={formContainerStyle}>
        <h1 style={titleStyle}>Create Account</h1>
        <p style={subtitleStyle}>Sign up to get started</p>

        {error && (
          <ErrorMessage
            message={error}
            onDismiss={() => setError(null)}
          />
        )}

        <form style={formStyle} onSubmit={handleSubmit}>
          <div style={rowStyle}>
            <div style={fieldStyle}>
              <label style={labelStyle} htmlFor="firstName">First Name</label>
              <input
                id="firstName"
                name="firstName"
                type="text"
                style={inputStyle}
                value={formData.firstName}
                onChange={handleChange}
                placeholder="First name"
                required
                disabled={loading}
              />
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle} htmlFor="lastName">Last Name</label>
              <input
                id="lastName"
                name="lastName"
                type="text"
                style={inputStyle}
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Last name"
                required
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle} htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              style={inputStyle}
              value={formData.username}
              onChange={handleChange}
              placeholder="Choose a username"
              required
              disabled={loading}
            />
          </div>

          <div>
            <label style={labelStyle} htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              style={inputStyle}
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              disabled={loading}
            />
          </div>

          <div>
            <label style={labelStyle} htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              style={inputStyle}
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password"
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
            {loading ? <LoadingSpinner size="sm" /> : 'Create Account'}
          </button>
        </form>

        <div style={linkContainerStyle}>
          <span style={linkTextStyle}>
            Already have an account?{' '}
            <Link to="/login" style={linkStyle}>Sign in</Link>
          </span>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
