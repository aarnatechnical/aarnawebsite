export const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '');
const EVENTS_BASE = `${API_BASE}/api/ishanya`;
export const ADMIN_TOKEN_KEY = 'aarna_admin_token';

function getAuthHeaders() {
  try {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data.detail || data.message || data.error || 'Request failed. Please try again.';
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const eventsApi = {
  register: async (payload) => {
    const res = await fetch(`${EVENTS_BASE}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return handleResponse(res);
  },

  submitPayment: async (payload) => {
    const res = await fetch(`${EVENTS_BASE}/payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return handleResponse(res);
  },

  getStatus: async (registrationId) => {
    const res = await fetch(`${EVENTS_BASE}/status/${encodeURIComponent(registrationId)}`);
    return handleResponse(res);
  },

  updateMembers: async (registrationId, payload) => {
    const res = await fetch(`${EVENTS_BASE}/members/${encodeURIComponent(registrationId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return handleResponse(res);
  },

  getTeams: async (eventId = 'all') => {
    const qs = eventId && eventId !== 'all' ? `?event_id=${encodeURIComponent(eventId)}` : '';
    const res = await fetch(`${EVENTS_BASE}/admin/teams${qs}`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  updateTeamStatus: async (registrationId, payload) => {
    const res = await fetch(
      `${EVENTS_BASE}/admin/teams/${encodeURIComponent(registrationId)}/status`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(payload),
      }
    );
    return handleResponse(res);
  },

  getScreenshot: async (registrationId) => {
    const res = await fetch(
      `${EVENTS_BASE}/admin/teams/${encodeURIComponent(registrationId)}/screenshot`,
      { headers: { ...getAuthHeaders() } }
    );
    return handleResponse(res);
  },

  deleteTeam: async (registrationId) => {
    const res = await fetch(`${EVENTS_BASE}/admin/teams/${encodeURIComponent(registrationId)}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  restoreTeam: async (registrationId) => {
    const res = await fetch(
      `${EVENTS_BASE}/admin/teams/${encodeURIComponent(registrationId)}/restore`,
      {
        method: 'POST',
        headers: { ...getAuthHeaders() },
      }
    );
    return handleResponse(res);
  },

  permanentDeleteTeam: async (registrationId) => {
    const res = await fetch(
      `${EVENTS_BASE}/admin/teams/${encodeURIComponent(registrationId)}/permanent`,
      {
        method: 'DELETE',
        headers: { ...getAuthHeaders() },
      }
    );
    return handleResponse(res);
  },
};
