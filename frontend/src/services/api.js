/**
 * Parkora API Service Client
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('parkora_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || 'Network request failed');
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  // Auth
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/auth/me'),
  updateProfile: (payload) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),

  // Spaces
  getSpaces: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/spaces${query ? `?${query}` : ''}`);
  },
  getMySpaces: () => request('/spaces/my'),
  getSpace: (id) => request(`/spaces/${id}`),
  createSpace: (payload) => request('/spaces', { method: 'POST', body: JSON.stringify(payload) }),
  toggleSpace: (id) => request(`/spaces/${id}/toggle`, { method: 'PATCH' }),
  deleteSpace: (id) => request(`/spaces/${id}`, { method: 'DELETE' }),

  // Bookings
  createBooking: (payload) => request('/bookings', { method: 'POST', body: JSON.stringify(payload) }),
  getMyBookings: (status) => request(`/bookings/my${status ? `?status=${status}` : ''}`),
  getOwnerBookings: (status) => request(`/bookings/owner${status ? `?status=${status}` : ''}`),
  getBooking: (id) => request(`/bookings/${id}`),
  approveBooking: (id) => request(`/bookings/${id}/approve`, { method: 'PATCH' }),
  rejectBooking: (id, reason) => request(`/bookings/${id}/reject`, { method: 'PATCH', body: JSON.stringify({ reason }) }),

  // Payments & Checkout
  checkout: (payload) => request('/payments/checkout', { method: 'POST', body: JSON.stringify(payload) }),
  getReceipt: (txnRef) => request(`/payments/receipt/${txnRef}`),
  getPaymentHistory: () => request('/payments/history'),

  // Notifications
  getNotifications: () => request('/notifications'),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () => request('/notifications/read-all', { method: 'PATCH' }),

  // Enquiries
  submitEnquiry: (payload) => request('/enquiries', { method: 'POST', body: JSON.stringify(payload) }),

  // Dashboard Stats
  getOwnerStats: () => request('/dashboard/owner-stats'),
  getCarOwnerStats: () => request('/dashboard/car-owner-stats'),
};
