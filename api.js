const API_URL = `${window.location.origin}/api`;

const api = {
  async signup(name, email, password) {
    const res = await fetch(`${API_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Signup failed.');
    return data;
  },

  async login(email, password) {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed.');
    return data;
  },

  async submitLink(url, userId, collectionId) {
    const res = await fetch(`${API_URL}/links`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, userId, collectionId })
    });
    return res.json();
  },

  async getLinks(userId, filters = {}) {
    const params = new URLSearchParams({ userId, ...filters });
    const res = await fetch(`${API_URL}/links?${params}`);
    return res.json();
  },

  async trackOpen(linkId) {
    await fetch(`${API_URL}/links/${linkId}/open`, { method: 'POST' });
  },

  async getTags(userId) {
    const res = await fetch(`${API_URL}/tags?userId=${userId}`);
    return res.json();
  },

  async getCollections(userId) {
    const res = await fetch(`${API_URL}/collections?userId=${userId}`);
    return res.json();
  },

  async extractMetadata(url) {
    const params = new URLSearchParams({ url });
    const res = await fetch(`${API_URL}/metadata?${params}`);
    return res.json();
  },

  async createCollection(userId, name, description) {
    const res = await fetch(`${API_URL}/collections`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, name, description })
    });
    return res.json();
  }
};

window.api = api;
