const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const response = await fetch(`${API_URL}${path}`, {
    cache: 'no-store',
    ...options,
    headers
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Request failed. Please try again.');
  return data;
}

function authHeader(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  health: () => request('/api/health'),
  categories: () => request('/api/categories'),
  products: (params = {}) => {
    const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined)).toString();
    return request(`/api/products${query ? `?${query}` : ''}`);
  },
  featured: () => request('/api/products/featured'),
  product: (id) => request(`/api/products/${id}`),
  recommendations: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/api/recommendations?${query}`);
  },
  register: (payload) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: (token) => request('/api/auth/me', { headers: authHeader(token) }),
  createOrder: (payload, token) => request('/api/orders', { method: 'POST', headers: authHeader(token), body: JSON.stringify(payload) }),
  myOrders: (token) => request('/api/orders/my-orders', { headers: authHeader(token) }),
  contact: (payload) => request('/api/contact', { method: 'POST', body: JSON.stringify(payload) }),
  newsletter: (payload) => request('/api/newsletter', { method: 'POST', body: JSON.stringify(payload) }),
  adminLogin: (payload) => request('/api/admin/login', { method: 'POST', body: JSON.stringify(payload) }),
  adminStats: (token) => request('/api/admin/stats', { headers: authHeader(token) }),
  adminOrders: (token) => request('/api/admin/orders', { headers: authHeader(token) }),
  adminCustomers: (token) => request('/api/admin/customers', { headers: authHeader(token) }),
  adminMessages: (token) => request('/api/admin/messages', { headers: authHeader(token) }),
  adminProducts: (token) => request('/api/admin/products', { headers: authHeader(token) }),
  adminCreateProduct: (payload, token) => request('/api/admin/products', { method: 'POST', headers: authHeader(token), body: JSON.stringify(payload) }),
  adminUpdateProduct: (id, payload, token) => request(`/api/admin/products/${id}`, { method: 'PUT', headers: authHeader(token), body: JSON.stringify(payload) }),
  adminDeleteProduct: (id, token) => request(`/api/admin/products/${id}`, { method: 'DELETE', headers: authHeader(token) }),
  adminDeleteOrder: (id, token) => request(`/api/admin/orders/${id}`, { method: 'DELETE', headers: authHeader(token) }),
  adminDeleteMessage: (id, token) => request(`/api/admin/messages/${id}`, { method: 'DELETE', headers: authHeader(token) }),
  adminUpdateOrderStatus: (id, status, token) => request(`/api/admin/orders/${id}/status`, { method: 'PATCH', headers: authHeader(token), body: JSON.stringify({ status }) })
};
