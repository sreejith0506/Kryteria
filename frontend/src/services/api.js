import axios from 'axios';
import { getAuthToken } from '../utils/authStorage';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    const isAuthCredentialCall =
      requestUrl.includes('/api/auth/login') || requestUrl.includes('/api/auth/register');

    if (error.response?.status === 401 && !isAuthCredentialCall && unauthorizedHandler) {
      unauthorizedHandler(
        error.response?.data?.message || 'Your session expired. Please sign in again.'
      );
    }
    return Promise.reject(error);
  }
);

/**
 * Checks backend availability via GET /api/health.
 */
export async function checkHealth() {
  const response = await apiClient.get('/api/health', { timeout: 5000 });
  return response.data;
}

/**
 * Registers a new user account via POST /api/auth/register.
 */
export async function registerUser(payload) {
  try {
    const response = await apiClient.post('/api/auth/register', payload);
    return response.data;
  } catch (error) {
    throw new Error(extractAuthErrorMessage(error, 'Registration failed.'));
  }
}

/**
 * Signs in with email & password via POST /api/auth/login.
 */
export async function loginUser(payload) {
  try {
    const response = await apiClient.post('/api/auth/login', payload);
    return response.data;
  } catch (error) {
    throw new Error(extractAuthErrorMessage(error, 'Sign in failed.'));
  }
}

/**
 * Starts a backend-backed demo recruiter session via POST /api/auth/demo.
 */
export async function loginDemoUser() {
  try {
    const response = await apiClient.post('/api/auth/demo');
    return response.data;
  } catch (error) {
    throw new Error(extractAuthErrorMessage(error, 'Unable to start demo session.'));
  }
}

/**
 * Validates the current bearer token and returns the authenticated user profile.
 */
export async function fetchCurrentUser() {
  const response = await apiClient.get('/api/auth/me', { timeout: 8000 });
  return response.data;
}

/**
 * Notifies backend on sign out.
 */
export async function logoutUser() {
  try {
    await apiClient.post('/api/auth/logout', null, { timeout: 4000 });
  } catch {
    // Sign out locally even if backend is offline
  }
}

/**
 * Uploads a PDF resume and job description to POST /api/analyze.
 */
export async function analyzeResume(resumeFile, jobDescription) {
  const formData = new FormData();
  formData.append('resume', resumeFile);
  formData.append('jobDescription', jobDescription);

  try {
    const response = await apiClient.post('/api/analyze', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw new Error(extractApiErrorMessage(error));
  }
}

/**
 * Pipeline CRUD endpoints for authenticated accounts.
 */
export async function fetchScreenings() {
  const response = await apiClient.get('/api/screenings', { timeout: 10000 });
  return response.data;
}

export async function saveScreening(record) {
  const response = await apiClient.post('/api/screenings', record);
  return response.data;
}

export async function toggleScreeningShortlist(id) {
  const response = await apiClient.patch(`/api/screenings/${encodeURIComponent(id)}/shortlist`);
  return response.data;
}

export async function deleteScreening(id) {
  await apiClient.delete(`/api/screenings/${encodeURIComponent(id)}`);
}

export async function clearScreenings() {
  await apiClient.delete('/api/screenings');
}

export async function compareScreenings(baseId, targetId) {
  const response = await apiClient.get('/api/screenings/compare', {
    params: { baseId, targetId },
    timeout: 8000,
  });
  return response.data;
}

/**
 * Enhances rough resume notes into quantified ATS-ready text via POST /api/resume/enhance.
 */
export async function enhanceResumeSection({ sectionType, rawText, targetRole }) {
  try {
    const response = await apiClient.post(
      '/api/resume/enhance',
      { sectionType, rawText, targetRole },
      { timeout: 30000 }
    );
    return response.data;
  } catch (error) {
    throw new Error(extractApiErrorMessage(error));
  }
}

function extractAuthErrorMessage(error, fallback) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (!error.response) {
    return 'Cannot reach the Kryteria backend on http://localhost:8080. Start the Spring Boot server or use Demo Recruiter mode.';
  }
  return `${fallback} (HTTP ${error.response.status})`;
}

function extractApiErrorMessage(error) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.response?.status === 413) {
    return 'Uploaded PDF exceeds the 5MB server size limit.';
  }
  if (error.code === 'ECONNABORTED') {
    return 'Analysis request timed out. Please try again.';
  }
  if (!error.response) {
    return 'Cannot reach the Kryteria backend on http://localhost:8080. Ensure the Spring Boot server is running or enable Demo Mode.';
  }
  return `Analysis failed (HTTP ${error.response.status}).`;
}
