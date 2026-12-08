const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, { status, fields = {}, code } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
    this.code = code;
  }
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  }

  if (!response.ok) {
    throw new ApiError(payload?.error || payload?.message || `Request failed (${response.status})`, {
      status: response.status,
      fields: payload?.fields ?? {},
      code: payload?.code,
    });
  }

  return payload;
}

function buildQueryString(params) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'all') {
      qs.set(key, String(value));
    }
  });
  return qs.toString();
}

export const studentsApi = {
  async checkHealth() {
    const response = await fetch(`${API_BASE}/api/health`);
    const payload = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, ...payload };
  },

  async list(params) {
    const qs = buildQueryString(params);
    return request(`/api/students${qs ? `?${qs}` : ''}`);
  },

  async create(data) {
    return request('/api/students', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async update(id, data) {
    return request(`/api/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async remove(id) {
    return request(`/api/students/${id}`, {
      method: 'DELETE',
    });
  },

  getExportUrl(params) {
    const qs = buildQueryString(params);
    return `${API_BASE}/api/students/export${qs ? `?${qs}` : ''}`;
  },
};
