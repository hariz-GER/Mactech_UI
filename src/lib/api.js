// In development, use Vite's same-origin proxy so the backend does not need
// to allow browser CORS requests from the developer's machine.
const API_URL = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

async function request(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    })
  } catch {
    throw new Error('Could not reach the backend. Check that the API is deployed and VITE_API_URL is set.')
  }
  const data = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) {
    const detail = data?.detail
    const message = Array.isArray(detail)
      ? detail.map(issue => `${Array.isArray(issue.loc) ? issue.loc.slice(1).join('.') : 'Field'}: ${issue.msg || 'is invalid'}`).join('; ')
      : typeof detail === 'string' ? detail : `Request failed (${response.status})`
    throw new Error(message)
  }
  return data
}

const formatProduct = product => ({
  ...product,
  price: `₹${Number(product.price).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`,
})

export const api = {
  products: async () => (await request('/products')).map(formatProduct),
  submitInquiry: payload => request('/inquiries', { method: 'POST', body: JSON.stringify(payload) }),
  quotations: () => request('/quotations'),
  login: credentials => request('/admin/login', { method: 'POST', body: JSON.stringify(credentials) }),
  adminProducts: token => request('/admin/products', { headers: { Authorization: `Bearer ${token}` } }),
  saveProduct: (token, product) => request(product.id ? `/admin/products/${product.id}` : '/admin/products', {
    method: product.id ? 'PUT' : 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(product),
  }),
  deleteProduct: (token, id) => request(`/admin/products/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
  inquiries: token => request('/admin/inquiries', { headers: { Authorization: `Bearer ${token}` } }),
  adminAnalytics: (token, start, end) => {
    const query = new URLSearchParams({ start, end })
    return request(`/admin/analytics?${query}`, { headers: { Authorization: `Bearer ${token}` } })
  },
  updateInquiry: (token, id, status) => request(`/admin/inquiries/${id}`, {
    method: 'PATCH', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify({ status }),
  }),
}
