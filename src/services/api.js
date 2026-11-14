const TOKEN_KEY = 'admin_token'
const NAME_KEY = 'admin_name'

export const auth = {
  get token() { return localStorage.getItem(TOKEN_KEY) },
  get name() { return localStorage.getItem(NAME_KEY) || '' },
  save(token, name) { localStorage.setItem(TOKEN_KEY, token); localStorage.setItem(NAME_KEY, name) },
  clear() { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(NAME_KEY) }
}

async function request(path, { method = 'GET', body, admin = false } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (admin && auth.token) headers.Authorization = `Bearer ${auth.token}`
  let res
  try {
    res = await fetch('/api' + path, { method, headers, body: body ? JSON.stringify(body) : undefined })
  } catch (e) {
    throw new Error('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    if (res.status === 401 && admin) { auth.clear(); window.location.href = '/admin/login' }
    throw new Error(data.message || 'เกิดข้อผิดพลาด')
  }
  return data
}

export const api = {
  submitLeave: body => request('/leaves', { method: 'POST', body }),
  trackLeave: code => request('/leaves/track/' + encodeURIComponent(code)),
  login: body => request('/admin/login', { method: 'POST', body }),
  stats: () => request('/admin/stats', { admin: true }),
  leaves: (status, q) => request(`/admin/leaves?status=${status || ''}&q=${encodeURIComponent(q || '')}`, { admin: true }),
  review: (id, body) => request('/admin/leaves/' + id, { method: 'PATCH', body, admin: true }),
  remove: id => request('/admin/leaves/' + id, { method: 'DELETE', admin: true })
}
