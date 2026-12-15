const AUTH_SESSION_KEY = 'kryteria_auth_session_v1';

export const OFFLINE_DEMO_USER = {
  id: 'usr-offline-demo',
  fullName: 'Elena Vance',
  email: 'demo@kryteria.ai',
  company: 'Kryteria Talent Labs',
  role: 'Lead Technical Recruiter',
  createdAt: new Date().toISOString(),
};

export function loadAuthSession() {
  try {
    const raw =
      localStorage.getItem(AUTH_SESSION_KEY) || sessionStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.token || !parsed?.user?.id) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveAuthSession(session, rememberMe = true) {
  try {
    clearAuthSession();
    const payload = JSON.stringify({
      token: session.token,
      user: session.user,
      isOfflineDemo: Boolean(session.isOfflineDemo),
      rememberMe: Boolean(rememberMe),
      savedAt: new Date().toISOString(),
    });
    if (rememberMe) {
      localStorage.setItem(AUTH_SESSION_KEY, payload);
    } else {
      sessionStorage.setItem(AUTH_SESSION_KEY, payload);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAuthSession() {
  try {
    localStorage.removeItem(AUTH_SESSION_KEY);
    sessionStorage.removeItem(AUTH_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getAuthToken() {
  const session = loadAuthSession();
  if (!session || session.isOfflineDemo) {
    return null;
  }
  return session.token || null;
}
