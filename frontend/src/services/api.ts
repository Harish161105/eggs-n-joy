// src/services/api.ts
// HTTP API client for Eggs n Joy backend
// Replaces the old Electron-based DatabaseService

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// ── Token helpers ─────────────────────────────────────────────────────────────
export function getToken(): string | null {
  return localStorage.getItem('eggsnjoy_token');
}

export function setToken(token: string) {
  localStorage.setItem('eggsnjoy_token', token);
}

export function clearToken() {
  localStorage.removeItem('eggsnjoy_token');
}

// ── Base fetch wrapper ────────────────────────────────────────────────────────
async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (res.status === 401 || res.status === 403) {
    clearToken();
    window.location.href = '/login';
    throw new Error('Session expired. Please log in again.');
  }

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Request failed: ${res.status}`);
  }
  return data as T;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (username: string, password: string) =>
    apiFetch<{ token: string; user: { id: number; username: string } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  me: () => apiFetch<{ user: { id: number; username: string } }>('/auth/me'),
};

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const dashboardApi = {
  getStats: () => apiFetch<any>('/dashboard/stats'),
  getEggTrend: (days = 7) => apiFetch<any[]>(`/dashboard/egg-trend?days=${days}`),
  getFeedByFlock: () => apiFetch<any[]>('/dashboard/feed-by-flock'),
  getRecentActivity: () => apiFetch<any>('/dashboard/recent-activity'),
  getReports: (start: string, end: string) =>
    apiFetch<any[]>(`/dashboard/reports?start=${start}&end=${end}`),
  getInventory: () => apiFetch<any[]>('/dashboard/inventory'),
};

// ── Sheds ─────────────────────────────────────────────────────────────────────
export const shedsApi = {
  getAll: () => apiFetch<any[]>('/sheds'),
  create: (data: { name: string; capacity?: number; location?: string }) =>
    apiFetch<any>('/sheds', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<{ name: string; capacity: number; location: string }>) =>
    apiFetch<any>(`/sheds/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) =>
    apiFetch<any>(`/sheds/${id}`, { method: 'DELETE' }),
};

// ── Flocks ────────────────────────────────────────────────────────────────────
export const flocksApi = {
  getAll: () => apiFetch<any[]>('/flocks'),
  getActive: () => apiFetch<any[]>('/flocks/active'),
  create: (data: any) =>
    apiFetch<any>('/flocks', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: any) =>
    apiFetch<any>(`/flocks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

// ── Daily Operations ──────────────────────────────────────────────────────────
export const dailyOpsApi = {
  get: (date: string) => apiFetch<any[]>(`/daily-operations?date=${date}`),
  saveOne: (data: any) =>
    apiFetch<any>('/daily-operations', { method: 'POST', body: JSON.stringify(data) }),
  saveBulk: (date: string, entries: any[]) =>
    apiFetch<any>('/daily-operations/bulk', {
      method: 'POST',
      body: JSON.stringify({ date, entries }),
    }),
};

// ── Sales ─────────────────────────────────────────────────────────────────────
export const salesApi = {
  getAll: (start?: string, end?: string) => {
    const params = new URLSearchParams();
    if (start) params.set('start', start);
    if (end) params.set('end', end);
    return apiFetch<any[]>(`/sales?${params}`);
  },
  create: (data: any) =>
    apiFetch<any>('/sales', { method: 'POST', body: JSON.stringify(data) }),
  updatePayment: (id: number, payment_status: 'paid' | 'pending') =>
    apiFetch<any>(`/sales/${id}/payment`, {
      method: 'PATCH',
      body: JSON.stringify({ payment_status }),
    }),
  getBuyers: () => apiFetch<any[]>('/sales/buyers'),
  createBuyer: (data: any) =>
    apiFetch<any>('/sales/buyers', { method: 'POST', body: JSON.stringify(data) }),
  updateBuyer: (id: number, data: any) =>
    apiFetch<any>(`/sales/buyers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteBuyer: (id: number) =>
    apiFetch<any>(`/sales/buyers/${id}`, { method: 'DELETE' }),
};

// ── Vendors ───────────────────────────────────────────────────────────────────
export const vendorsApi = {
  getAll: () => apiFetch<any[]>('/vendors'),
  create: (data: any) =>
    apiFetch<any>('/vendors', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: any) =>
    apiFetch<any>(`/vendors/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) =>
    apiFetch<any>(`/vendors/${id}`, { method: 'DELETE' }),
};

// ── Expenses ──────────────────────────────────────────────────────────────────
export const expensesApi = {
  getAll: (params?: { category?: string; start?: string; end?: string }) => {
    const q = new URLSearchParams(params as any).toString();
    return apiFetch<any[]>(`/expenses${q ? '?' + q : ''}`);
  },
  create: (data: any) =>
    apiFetch<any>('/expenses', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: any) =>
    apiFetch<any>(`/expenses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) =>
    apiFetch<any>(`/expenses/${id}`, { method: 'DELETE' }),
};

// ── Feed ──────────────────────────────────────────────────────────────────────
export const feedApi = {
  getMaterials: () => apiFetch<any[]>('/feed/materials'),
  createMaterial: (data: any) =>
    apiFetch<any>('/feed/materials', { method: 'POST', body: JSON.stringify(data) }),
  updateMaterial: (id: number, data: any) =>
    apiFetch<any>(`/feed/materials/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteMaterial: (id: number) =>
    apiFetch<any>(`/feed/materials/${id}`, { method: 'DELETE' }),

  getFormulas: () => apiFetch<any[]>('/feed/formulas'),
  createFormula: (data: any) =>
    apiFetch<any>('/feed/formulas', { method: 'POST', body: JSON.stringify(data) }),

  getProduction: () => apiFetch<any[]>('/feed/production'),
  createProduction: (data: any) =>
    apiFetch<any>('/feed/production', { method: 'POST', body: JSON.stringify(data) }),
};
