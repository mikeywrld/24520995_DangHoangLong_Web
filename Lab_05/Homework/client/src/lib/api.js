const VOTER_STORAGE_KEY = 'lab05_voter_id';

export function getVoterId() {
  try {
    let id = window.localStorage.getItem(VOTER_STORAGE_KEY);
    if (!id) {
      id = `voter_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
      window.localStorage.setItem(VOTER_STORAGE_KEY, id);
    }
    return id;
  } catch {
    return 'voter_fallback_0001';
  }
}

async function request(url, { method = 'GET', body, token, headers = {}, signal } = {}) {
  const h = { ...headers };
  if (body !== undefined) h['Content-Type'] = 'application/json';
  if (token) h.Authorization = `Bearer ${token}`;
  const res = await fetch(url, { method, headers: h, body: body !== undefined ? JSON.stringify(body) : undefined, signal });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  health: (signal) => request('/api/health', { signal }),
  listReels: (signal) => request('/api/v2/reels', { signal }),
  getTelemetry: (reelId, signal) => request(`/api/v2/reels/${reelId}/telemetry`, { signal }),
  getBanTimeline: (reelId, signal) => request(`/api/v2/reels/${reelId}/ban-timeline`, { signal }),
  endorseReel: (reelId, token) =>
    request(`/api/v2/reels/${reelId}/endorse`, {
      method: 'PATCH',
      token,
      headers: token ? {} : { 'X-Voter-Id': getVoterId() },
    }),
  listRooms: (signal) => request('/api/v2/rooms', { signal }),
  listMessages: (roomId, signal) => request(`/api/v2/rooms/${roomId}/messages`, { signal }),
  postMessage: (roomId, { text, via = 'human' }, token) =>
    request(`/api/v2/rooms/${roomId}/messages`, { method: 'POST', body: { text, via }, token }),
  stageAppealDraft: ({ reelId, title, body, via = 'webmcp-agent' }, token) =>
    request('/api/v2/appeals/drafts', { method: 'POST', body: { reelId, title, body, via }, token }),
  devLogin: (displayName) => request('/api/dev-auth/token', { method: 'POST', body: { displayName } }),
};
