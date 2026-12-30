import { supabase } from './supabase';

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

async function getAuthHeader() {
  if (!supabase) return {};
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiRequest(path, options = {}) {
  const authHeader = await getAuthHeader();
  const headers = {
    'Content-Type': 'application/json',
    ...authHeader,
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message = payload?.error || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.code = payload?.code;
    error.details = payload?.details;
    throw error;
  }

  return payload;
}

export const api = {
  health: () => apiRequest('/health'),
  dashboardStats: () => apiRequest('/dashboard/stats'),
  listProjects: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.status && params.status !== 'all') qs.set('status', params.status);
    if (params.stage && params.stage !== 'all') qs.set('stage', params.stage);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest(`/projects${suffix}`);
  },
  getProject: (id) => apiRequest(`/projects/${id}`),
  createProject: (body) =>
    apiRequest('/projects', { method: 'POST', body: JSON.stringify(body) }),
  generateProject: (body) =>
    apiRequest('/projects/generate', { method: 'POST', body: JSON.stringify(body) }),
  updateProject: (id, body) =>
    apiRequest(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteProject: (id) => apiRequest(`/projects/${id}`, { method: 'DELETE' }),
  savePitchDeck: (id, body) =>
    apiRequest(`/projects/${id}/pitch-deck`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  regenerateDeck: (id) =>
    apiRequest(`/projects/${id}/regenerate-deck`, { method: 'POST' }),
};
