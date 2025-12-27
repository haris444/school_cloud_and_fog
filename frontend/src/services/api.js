const BASE_URL = '/api';
const TOKEN_KEY = 'pms_token';

// Get JWT token from localStorage
const getToken = () => localStorage.getItem(TOKEN_KEY);

// Set JWT token in localStorage
const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);

// Clear JWT token from localStorage
const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// Handle 401 responses by clearing token and redirecting to login
const handle401 = () => {
  clearToken();
  window.location.href = '/login';
};

// Core fetch wrapper with auth header and JSON handling
const apiFetch = async (endpoint, options = {}) => {
  const token = getToken();

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    handle401();
    throw new Error('Unauthorized');
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || error.error || 'Request failed');
  }

  // Handle empty responses (204 No Content)
  if (response.status === 204) {
    return null;
  }

  return response.json();
};

// Auth APIs
export const login = async (username, password) => {
  const data = await apiFetch('/users/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  if (data.access_token) {
    setToken(data.access_token);
  }
  return data;
};

export const signup = async (userData) => {
  return apiFetch('/users/signup', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
};

// User APIs
export const getCurrentUser = async () => {
  return apiFetch('/users/me');
};

export const fetchAllUsers = async () => {
  return apiFetch('/users/');
};

export const activateUser = async (userId) => {
  return apiFetch(`/users/${userId}/activate`, {
    method: 'PUT',
  });
};

export const deactivateUser = async (userId) => {
  return apiFetch(`/users/${userId}/deactivate`, {
    method: 'PUT',
  });
};

export const changeUserRole = async (userId) => {
  return apiFetch(`/users/${userId}/admin`, {
    method: 'PUT',
  });
};

// Team APIs
export const fetchTeams = async () => {
  return apiFetch('/teams/');
};

export const fetchTeam = async (teamId) => {
  return apiFetch(`/teams/${teamId}`);
};

export const createTeam = async (data) => {
  return apiFetch('/teams/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

export const deleteTeam = async (teamId) => {
  return apiFetch(`/teams/${teamId}`, {
    method: 'DELETE',
  });
};

export const addTeamMember = async (teamId, userId) => {
  return apiFetch(`/teams/${teamId}/members`, {
    method: 'POST',
    body: JSON.stringify({ user_id: userId }),
  });
};

export const removeTeamMember = async (teamId, userId) => {
  return apiFetch(`/teams/${teamId}/members/${userId}`, {
    method: 'DELETE',
  });
};

export const leaveTeam = async (teamId) => {
  return apiFetch(`/teams/${teamId}/leave`, {
    method: 'DELETE',
  });
};

export const promoteToLeader = async (teamId, userId) => {
  return apiFetch(`/teams/${teamId}/members/${userId}/role`, {
    method: 'PUT',
    body: JSON.stringify({ role: 'LEADER' }),
  });
};

// Project APIs
export const fetchTeamProjects = async (teamId) => {
  return apiFetch(`/teams/${teamId}/projects`);
};

export const fetchAllProjects = async () => {
  return apiFetch('/teams/projects');
};

export const fetchProject = async (projectId) => {
  return apiFetch(`/projects/${projectId}`);
};

export const createProject = async (teamId, data) => {
  return apiFetch(`/teams/${teamId}/projects`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

export const reassignProjectTeam = async (projectId, teamId) => {
  return apiFetch(`/projects/${projectId}/team`, {
    method: 'PUT',
    body: JSON.stringify({ team_id: teamId }),
  });
};

// Task APIs
export const fetchTasks = async (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.append(key, value);
    }
  });
  const queryString = params.toString();
  return apiFetch(`/tasks/${queryString ? `?${queryString}` : ''}`);
};

export const fetchTask = async (taskId) => {
  return apiFetch(`/tasks/${taskId}`);
};

export const createTask = async (data) => {
  return apiFetch('/tasks/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

export const updateTask = async (taskId, data) => {
  return apiFetch(`/tasks/${taskId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
};

export const deleteTask = async (taskId) => {
  return apiFetch(`/tasks/${taskId}`, {
    method: 'DELETE',
  });
};

export const updateTaskStatus = async (taskId, status) => {
  return apiFetch(`/tasks/${taskId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
};

export const fetchMyTasks = async (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.append(key, value);
    }
  });
  const queryString = params.toString();
  return apiFetch(`/tasks/my-tasks${queryString ? `?${queryString}` : ''}`);
};

// Comment APIs
export const fetchComments = async (taskId) => {
  return apiFetch(`/tasks/${taskId}/comments`);
};

export const addComment = async (taskId, text) => {
  return apiFetch(`/tasks/${taskId}/comments`, {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
};

export const deleteComment = async (taskId, commentId) => {
  return apiFetch(`/tasks/${taskId}/comments/${commentId}`, {
    method: 'DELETE',
  });
};

// Metrics APIs
export const fetchMetrics = async (options = {}) => {
  const params = new URLSearchParams();
  if (options.days) {
    params.append('days', options.days);
  }
  if (options.team_id) {
    params.append('team_id', options.team_id);
  }
  const queryString = params.toString();
  return apiFetch(`/tasks/metrics${queryString ? `?${queryString}` : ''}`);
};

// Utility exports for token management
export { getToken, setToken, clearToken };
