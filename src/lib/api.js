export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '')

export const AUTH_TOKEN_KEY = 'workforce-ai-auth-token'

export function getStoredToken() {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

export function setStoredToken(token) {
  try {
    if (token) window.localStorage.setItem(AUTH_TOKEN_KEY, token)
    else window.localStorage.removeItem(AUTH_TOKEN_KEY)
  } catch {}
}

export async function apiRequest(path, { method = 'GET', body, token, headers = {}, isForm = false } = {}) {
  const authToken = token !== undefined ? token : getStoredToken()
  const finalHeaders = {
    Accept: 'application/json',
    ...headers,
  }
  if (body !== undefined && !isForm) finalHeaders['Content-Type'] = 'application/json'
  if (authToken) finalHeaders.Authorization = `Bearer ${authToken}`

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: finalHeaders,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    })
  } catch {
    throw new Error(
      `Unable to reach agent-api at ${API_BASE_URL}. Make sure the FastAPI server is running.`
    )
  }

  if (response.status === 204) return null

  let payload = null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    payload = await response.json().catch(() => null)
  } else {
    const text = await response.text().catch(() => '')
    payload = text ? { detail: text } : null
  }

  if (!response.ok) {
    const detail = payload?.detail
    const message = Array.isArray(detail)
      ? detail.map(d => d.msg || String(d)).join(', ')
      : detail || `Request failed (${response.status})`
    const err = new Error(message)
    err.status = response.status
    err.payload = payload
    throw err
  }

  return payload
}

export const authApi = {
  register: data => apiRequest('/auth/register', { method: 'POST', body: data, token: '' }),
  login: data => apiRequest('/auth/login', { method: 'POST', body: data, token: '' }),
  me: token => apiRequest('/auth/me', { method: 'GET', token }),
  logout: token => apiRequest('/auth/logout', { method: 'POST', token }),
  acceptInvitation: data => apiRequest('/organizations/invitations/accept', { method: 'POST', body: data, token: '' }),
}

export const orgApi = {
  create: data => apiRequest('/organizations', { method: 'POST', body: data }),
  current: token => apiRequest('/organizations/current', { method: 'GET', token }),
  updateCurrent: (data, token) => apiRequest('/organizations/current', { method: 'PATCH', body: data, token }),
  members: token => apiRequest('/organizations/current/members', { method: 'GET', token }),
  updateMember: (id, data, token) => apiRequest(`/organizations/current/members/${id}`, { method: 'PATCH', body: data, token }),
  removeMember: (id, token) => apiRequest(`/organizations/current/members/${id}`, { method: 'DELETE', token }),
  invitations: token => apiRequest('/organizations/current/invitations', { method: 'GET', token }),
  createInvitation: (data, token) => apiRequest('/organizations/current/invitations', { method: 'POST', body: data, token }),
  revokeInvitation: (id, token) => apiRequest(`/organizations/current/invitations/${id}`, { method: 'DELETE', token }),
}

export const agentsApi = {
  list: ({ category, status, search } = {}, token) => {
    const params = new URLSearchParams()
    if (category && category !== 'All Categories') params.set('category', category)
    if (status && status !== 'All Status') params.set('status', status)
    if (search) params.set('search', search)
    const qs = params.toString()
    return apiRequest(`/agents${qs ? `?${qs}` : ''}`, { method: 'GET', token })
  },
  get: (id, token) => apiRequest(`/agents/${id}`, { method: 'GET', token }),
  create: (data, token) => apiRequest('/agents', { method: 'POST', body: data, token }),
  update: (id, data, token) => apiRequest(`/agents/${id}`, { method: 'PATCH', body: data, token }),
  toggle: (id, token) => apiRequest(`/agents/${id}/toggle`, { method: 'POST', token }),
  saveDeployment: (id, deployment, token) => apiRequest(`/agents/${id}/deployment`, { method: 'PUT', body: deployment, token }),
  remove: (id, token) => apiRequest(`/agents/${id}`, { method: 'DELETE', token }),
  chat: (id, message, sessionId = 'playground', token) =>
    apiRequest(`/agents/${id}/chat`, { method: 'POST', body: { message, session_id: sessionId }, token }),
  messages: (id, sessionId = 'playground', token) =>
    apiRequest(`/agents/${id}/messages?session_id=${encodeURIComponent(sessionId)}`, { method: 'GET', token }),
  clearMessages: (id, sessionId = 'playground', token) =>
    apiRequest(`/agents/${id}/messages?session_id=${encodeURIComponent(sessionId)}`, { method: 'DELETE', token }),
  runs: (id, token) => apiRequest(`/agents/${id}/runs`, { method: 'GET', token }),
}

export const executionsApi = {
  list: ({ state, search, limit, offset } = {}, token) => {
    const params = new URLSearchParams()
    if (state && state !== 'All runs') params.set('state', state)
    if (search) params.set('search', search)
    if (limit !== undefined) params.set('limit', String(limit))
    if (offset !== undefined) params.set('offset', String(offset))
    const qs = params.toString()
    return apiRequest(`/executions${qs ? `?${qs}` : ''}`, { method: 'GET', token })
  },
  get: (runId, token) => apiRequest(`/executions/${runId}`, { method: 'GET', token }),
}

export const analyticsApi = {
  report: (range = '30d', token) =>
    apiRequest(`/analytics?range=${encodeURIComponent(range)}`, { method: 'GET', token }),
}

export const overviewApi = {
  get: token => apiRequest('/overview', { method: 'GET', token }),
}

export const knowledgeApi = {
  list: token => apiRequest('/knowledge', { method: 'GET', token }),
  uploadFile: (file, token) => {
    const form = new FormData()
    form.append('file', file)
    return apiRequest('/knowledge/upload', { method: 'POST', body: form, isForm: true, token })
  },
  createText: (name, content, token) =>
    apiRequest('/knowledge/text', { method: 'POST', body: { name, content }, token }),
  createWebsite: (name, url, token) =>
    apiRequest('/knowledge/website', { method: 'POST', body: { name, url }, token }),
  search: (query, token) => apiRequest('/knowledge/search', { method: 'POST', body: { query }, token }),
  remove: (id, token) => apiRequest(`/knowledge/${id}`, { method: 'DELETE', token }),
}

export const integrationsApi = {
  list: token => apiRequest('/integrations', { method: 'GET', token }),
  upsert: (provider, payload, token) =>
    apiRequest(`/integrations/${encodeURIComponent(provider)}`, { method: 'PUT', body: payload, token }),
  disconnect: (provider, token) =>
    apiRequest(`/integrations/${encodeURIComponent(provider)}`, { method: 'DELETE', token }),
}

export const billingApi = {
  overview: token => apiRequest('/billing/overview', { method: 'GET', token }),
  subscription: token => apiRequest('/billing/subscription', { method: 'GET', token }),
  updatePlan: (plan, token) => apiRequest('/billing/subscription', { method: 'PATCH', body: { plan }, token }),
  cancel: token => apiRequest('/billing/subscription/cancel', { method: 'POST', token }),
  resume: token => apiRequest('/billing/subscription/resume', { method: 'POST', token }),
}

export const videoAgentsApi = {
  list: token => apiRequest('/video-agents', { method: 'GET', token }),
  create: (data, token) => apiRequest('/video-agents', { method: 'POST', body: data, token }),
  update: (id, data, token) => apiRequest(`/video-agents/${id}`, { method: 'PATCH', body: data, token }),
  remove: (id, token) => apiRequest(`/video-agents/${id}`, { method: 'DELETE', token }),
  startConversation: (id, token) => apiRequest(`/video-agents/${id}/conversations`, { method: 'POST', token }),
  endConversation: (conversationId, duration, token) =>
    apiRequest(`/video-agents/conversations/${encodeURIComponent(conversationId)}/end`, { method: 'PATCH', body: { duration }, token }),
  conversations: token => apiRequest('/video-agents/conversations', { method: 'GET', token }),
}

export const workflowsApi = {
  list: token => apiRequest('/workflows', { method: 'GET', token }),
  create: (data, token) => apiRequest('/workflows', { method: 'POST', body: data, token }),
  update: (id, data, token) => apiRequest(`/workflows/${id}`, { method: 'PATCH', body: data, token }),
  toggle: (id, token) => apiRequest(`/workflows/${id}/toggle`, { method: 'POST', token }),
  run: (id, token) => apiRequest(`/workflows/${id}/run`, { method: 'POST', token }),
  remove: (id, token) => apiRequest(`/workflows/${id}`, { method: 'DELETE', token }),
}

export const tasksApi = {
  list: token => apiRequest('/tasks', { method: 'GET', token }),
  create: (data, token) => apiRequest('/tasks', { method: 'POST', body: data, token }),
  update: (id, data, token) => apiRequest(`/tasks/${id}`, { method: 'PATCH', body: data, token }),
  remove: (id, token) => apiRequest(`/tasks/${id}`, { method: 'DELETE', token }),
}

export const settingsApi = {
  getWorkspace: token => apiRequest('/settings/workspace', { method: 'GET', token }),
  updateWorkspace: (payload, token) => apiRequest('/settings/workspace', { method: 'PATCH', body: payload, token }),
  listApiKeys: token => apiRequest('/settings/api-keys', { method: 'GET', token }),
  createApiKey: (name, token) => apiRequest('/settings/api-keys', { method: 'POST', body: { name }, token }),
  revokeApiKey: (id, token) => apiRequest(`/settings/api-keys/${id}`, { method: 'DELETE', token }),
}
