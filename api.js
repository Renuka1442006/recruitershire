// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Helper to get token from localStorage
function getToken() {
  return localStorage.getItem('auth_token');
}

// Helper to set token
function setToken(token) {
  localStorage.setItem('auth_token', token);
}

// Helper to clear token
function clearToken() {
  localStorage.removeItem('auth_token');
}

// Helper to make API calls
async function apiCall(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (getToken()) {
    headers['Authorization'] = `Bearer ${getToken()}`;
  }

  const config = {
    method: options.method || 'GET',
    headers,
    ...options
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'API request failed');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// Auth API calls
const authAPI = {
  signup: (name, email, company, password) => 
    apiCall('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ name, email, company, password })
    }),

  login: (email, password) =>
    apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),

  getMe: () =>
    apiCall('/auth/me')
};

// Hiring Links API calls
const hiringLinksAPI = {
  create: (jobRole, jobDescription, mcqs, allowResume) =>
    apiCall('/hiring-links', {
      method: 'POST',
      body: JSON.stringify({ jobRole, jobDescription, mcqs, allowResume })
    }),

  getAll: () =>
    apiCall('/hiring-links'),

  getById: (id) =>
    apiCall(`/hiring-links/${id}`),

  getByCode: (linkCode) =>
    apiCall(`/hiring-links/public/${linkCode}`),

  update: (id, data) =>
    apiCall(`/hiring-links/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),

  delete: (id) =>
    apiCall(`/hiring-links/${id}`, {
      method: 'DELETE'
    })
};

// Applications API calls
const applicationsAPI = {
  submit: (linkCode, name, email, phone, experience, answers) =>
    apiCall('/applications/submit', {
      method: 'POST',
      body: JSON.stringify({ linkCode, name, email, phone, experience, answers })
    }),

  uploadResume: (candidateEmail, linkCode, linkedinProfile, portfolioLink, additionalNotes, resumeData, resumeFileName) =>
    apiCall('/applications/upload-resume', {
      method: 'POST',
      body: JSON.stringify({
        candidateEmail,
        linkCode,
        linkedinProfile,
        portfolioLink,
        additionalNotes,
        resumeData,
        resumeFileName
      })
    }),

  getByLinkCode: (linkCode) =>
    apiCall(`/applications/link/${linkCode}`)
};

// Candidates API calls
const candidatesAPI = {
  getByHiringLink: (linkId) =>
    apiCall(`/candidates/hiring-link/${linkId}`),

  getById: (candidateId) =>
    apiCall(`/candidates/${candidateId}`),

  downloadResume: (candidateId) => {
    const token = getToken();
    const url = `${API_BASE_URL}/candidates/download/${candidateId}`;
    const headers = {
      'Authorization': `Bearer ${token}`
    };
    return fetch(url, { headers }).then(res => {
      if (!res.ok) throw new Error('Download failed');
      return res.blob();
    });
  },

  getAnalytics: () =>
    apiCall('/candidates/analytics/summary')
};
