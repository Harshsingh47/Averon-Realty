export function getApiBaseUrl() {
  if (typeof window === 'undefined') {
    return process.env.BACKEND_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4000';
  }
  if (process.env.NEXT_PUBLIC_USE_SAME_ORIGIN_PROXY === 'true') {
    return '';
  }
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
}

export function resolveMediaUrl(url) {
  if (!url) return '/images/land-solan.jpg';
  if (url.startsWith('/media/')) {
    return `${getApiBaseUrl()}${url}`;
  }
  return url;
}

async function apiJson(path, options = {}) {
  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    const err = new Error(data.error || 'Request failed');
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function fetchPublicProperties(filters = {}, { signal } = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== '' && v !== null && v !== undefined) {
      params.set(k, String(v));
    }
  });

  const url = `${getApiBaseUrl()}/api/properties?${params.toString()}`;
  try {
    const res = await fetch(url, { cache: 'no-store', signal });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Failed to load properties');
    }
    return data;
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    if (typeof window === 'undefined') {
      console.error('SSR fetchPublicProperties warning:', error.message);
      return { ok: false, items: [], total: 0 };
    }
    throw error;
  }
}

export async function fetchPublicPropertyBySlug(slug) {
  const url = `${getApiBaseUrl()}/api/properties/${encodeURIComponent(slug)}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (res.status === 404) return null;
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load property details');
  }
  return data;
}

export async function fetchPublishedTestimonials() {
  const url = `${getApiBaseUrl()}/api/properties/testimonials`;
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.items) ? data.items : [];
  } catch {
    return [];
  }
}

export async function postPropertyEnquiry(payload) {
  return apiJson('/api/enquiries/property', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function postContactEnquiry(payload) {
  return apiJson('/api/enquiries/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function postPropertySubmission(payload) {
  return apiJson('/api/submissions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function uploadSubmissionMedia(fileList, kind = 'IMAGE') {
  const formData = new FormData();
  formData.append('kind', kind);
  Array.from(fileList || []).forEach((file) => {
    formData.append('files', file);
  });

  const res = await fetch(`${getApiBaseUrl()}/api/uploads/submission-media`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'File upload failed');
  }
  return data.files || [];
}

// ============================================================================
// AUTHENTICATION & PORTAL APIs (Phase 3)
// ============================================================================

export async function registerUser(payload) {
  return apiJson('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function loginUser(payload) {
  return apiJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function logoutUser() {
  return apiJson('/api/auth/logout', { method: 'POST', body: JSON.stringify({}) });
}

export async function fetchCurrentUser() {
  const res = await fetch(`${getApiBaseUrl()}/api/auth/me`, {
    credentials: 'include',
    cache: 'no-store',
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.ok ? data.user : null;
}

export async function updateUserProfile(payload) {
  return apiJson('/api/auth/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function fetchPortalDashboard() {
  return apiJson('/api/portal/dashboard', { method: 'GET', cache: 'no-store' });
}

export async function updateReturnedSubmission(id, payload) {
  return apiJson(`/api/portal/submissions/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function addSubmissionMedia(id, media) {
  return apiJson(`/api/portal/submissions/${encodeURIComponent(id)}/media`, {
    method: 'POST',
    body: JSON.stringify({ media }),
  });
}

export async function withdrawSubmission(id, reason) {
  return apiJson(`/api/portal/submissions/${encodeURIComponent(id)}/withdraw`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
}

export async function addPropertyMedia(propertyCodeOrId, media) {
  return apiJson(`/api/portal/properties/${encodeURIComponent(propertyCodeOrId)}/media`, {
    method: 'POST',
    body: JSON.stringify({ media }),
  });
}

export async function requestPropertyWithdrawal(propertyCodeOrId, reason) {
  return apiJson(`/api/portal/properties/${encodeURIComponent(propertyCodeOrId)}/withdraw`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
}

// ============================================================================
// ADMIN & SALES WORKSPACE APIs (Phase 4)
// ============================================================================

export async function fetchAdminOverview() {
  return apiJson('/api/admin/overview', { method: 'GET', cache: 'no-store' });
}

export async function fetchAdminCategories() {
  return apiJson('/api/admin/categories', { method: 'GET', cache: 'no-store' });
}

export async function createAdminCategory(payload) {
  return apiJson('/api/admin/categories', { method: 'POST', body: JSON.stringify(payload) });
}

export async function fetchAdminProperties(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return apiJson(`/api/admin/properties${qs ? `?${qs}` : ''}`, { method: 'GET', cache: 'no-store' });
}

export async function createAdminProperty(payload) {
  return apiJson('/api/admin/properties', { method: 'POST', body: JSON.stringify(payload) });
}

export async function updateAdminProperty(id, payload) {
  return apiJson(`/api/admin/properties/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function archiveAdminProperty(id) {
  return apiJson(`/api/admin/properties/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function fetchAdminSubmissions(status = '') {
  const qs = status ? `?status=${encodeURIComponent(status)}` : '';
  return apiJson(`/api/admin/submissions${qs}`, { method: 'GET', cache: 'no-store' });
}

export async function decideAdminSubmission(id, payload) {
  return apiJson(`/api/admin/submissions/${encodeURIComponent(id)}/decision`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminBuyerLeads(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return apiJson(`/api/admin/crm/buyers${qs ? `?${qs}` : ''}`, { method: 'GET', cache: 'no-store' });
}

export async function createAdminBuyerLead(payload) {
  return apiJson('/api/admin/crm/buyers', { method: 'POST', body: JSON.stringify(payload) });
}

export async function updateAdminBuyerLead(id, payload) {
  return apiJson(`/api/admin/crm/buyers/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function addAdminBuyerActivity(id, payload) {
  return apiJson(`/api/admin/crm/buyers/${encodeURIComponent(id)}/activities`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminSellerLeads(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return apiJson(`/api/admin/crm/sellers${qs ? `?${qs}` : ''}`, { method: 'GET', cache: 'no-store' });
}

export async function updateAdminSellerLead(id, payload) {
  return apiJson(`/api/admin/crm/sellers/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function addAdminSellerActivity(id, payload) {
  return apiJson(`/api/admin/crm/sellers/${encodeURIComponent(id)}/activities`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminTeam() {
  return apiJson('/api/admin/team', { method: 'GET', cache: 'no-store' });
}

export async function createSalesExecutive(payload) {
  return apiJson('/api/admin/team', { method: 'POST', body: JSON.stringify(payload) });
}

export async function fetchAdminAgents() {
  return apiJson('/api/admin/agents', { method: 'GET', cache: 'no-store' });
}

export async function updateAdminAgent(id, payload) {
  return apiJson(`/api/admin/agents/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function createAdminBrokerAgreement(agentId, payload) {
  return apiJson(`/api/admin/agents/${encodeURIComponent(agentId)}/agreements`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminSiteVisits() {
  return apiJson('/api/admin/site-visits', { method: 'GET', cache: 'no-store' });
}

export async function createAdminSiteVisit(payload) {
  return apiJson('/api/admin/site-visits', { method: 'POST', body: JSON.stringify(payload) });
}

export async function updateAdminSiteVisit(id, payload) {
  return apiJson(`/api/admin/site-visits/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminTransactions() {
  return apiJson('/api/admin/transactions', { method: 'GET', cache: 'no-store' });
}

export async function createAdminTransaction(payload) {
  return apiJson('/api/admin/transactions', { method: 'POST', body: JSON.stringify(payload) });
}

export async function updateAdminTransaction(id, payload) {
  return apiJson(`/api/admin/transactions/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminEnquiries() {
  return apiJson('/api/admin/enquiries', { method: 'GET', cache: 'no-store' });
}

export async function fetchAdminContent() {
  return apiJson('/api/admin/content', { method: 'GET', cache: 'no-store' });
}

export async function updateAdminContent(key, payload) {
  return apiJson(`/api/admin/content/${encodeURIComponent(key)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminAuditLogs(limit = 60) {
  return apiJson(`/api/admin/audit-logs?limit=${limit}`, { method: 'GET', cache: 'no-store' });
}

export async function fetchSalesWorkspace() {
  return apiJson('/api/sales/workspace', { method: 'GET', cache: 'no-store' });
}

export async function updateSalesBuyerLead(id, payload) {
  return apiJson(`/api/sales/buyers/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(payload) });
}

export async function addSalesBuyerActivity(id, payload) {
  return apiJson(`/api/sales/buyers/${encodeURIComponent(id)}/activities`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateSalesSellerLead(id, payload) {
  return apiJson(`/api/sales/sellers/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(payload) });
}

export async function addSalesSellerActivity(id, payload) {
  return apiJson(`/api/sales/sellers/${encodeURIComponent(id)}/activities`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateSalesSiteVisit(id, payload) {
  return apiJson(`/api/sales/site-visits/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

// ============================================================================
// SITE CONFIG & NOTIFICATIONS (Phase 5)
// ============================================================================

export async function fetchSiteConfig() {
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/site-config`, { cache: 'no-store' });
    const data = await res.json();
    if (res.ok && data.ok) {
      return { whatsappNumber: data.whatsappNumber, officialEmail: data.officialEmail };
    }
  } catch {
    // fallback to client config
  }
  return null;
}

export async function fetchAdminNotifications(limit = 60) {
  return apiJson(`/api/admin/notifications?limit=${limit}`, { method: 'GET', cache: 'no-store' });
}

export async function retryAdminNotification(id) {
  return apiJson(`/api/admin/notifications/${encodeURIComponent(id)}/retry`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export async function triggerAdminFollowUpReminders() {
  return apiJson('/api/admin/notifications/follow-up-reminders', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}
