import { clearStoredAuthSession, getStoredAuthSession, storeAuthSession } from './auth'

export const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000').replace(/\/$/, '')

function buildFetchOptions(options = {}, accessToken = '') {
  const headers = new Headers(options.headers || {})
  const nextOptions = {
    method: options.method || 'GET',
    ...options,
    headers,
  }

  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`)
  }

  if (options.body !== undefined && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (options.body !== undefined && !(options.body instanceof FormData) && typeof options.body !== 'string') {
    nextOptions.body = JSON.stringify(options.body)
  }

  return nextOptions
}

async function parseResponseData(response) {
  if (response.status === 204) {
    return null
  }

  return response.json().catch(() => null)
}

async function refreshAccessToken(session) {
  const response = await fetch(`${apiBaseUrl}/api/auth/refresh/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ refresh: session.refresh }),
  })

  const data = await parseResponseData(response)

  if (!response.ok || !data?.access) {
    clearStoredAuthSession()
    throw new Error('AUTH_REQUIRED')
  }

  return storeAuthSession({
    access: data.access,
    refresh: data.refresh ?? session.refresh,
    user: session.user,
  })
}

export async function requestJson(path, options = {}) {
  const response = await fetch(`${apiBaseUrl}${path}`, buildFetchOptions(options))
  const data = await parseResponseData(response)
  return { response, data }
}

export async function requestAuthJson(path, options = {}) {
  let session = getStoredAuthSession()

  if (!session?.access || !session?.refresh) {
    throw new Error('AUTH_REQUIRED')
  }

  let response = await fetch(`${apiBaseUrl}${path}`, buildFetchOptions(options, session.access))
  let data = await parseResponseData(response)

  if (response.status !== 401) {
    return { response, data }
  }

  session = await refreshAccessToken(session)
  response = await fetch(`${apiBaseUrl}${path}`, buildFetchOptions(options, session.access))
  data = await parseResponseData(response)

  if (response.status === 401) {
    clearStoredAuthSession()
    throw new Error('AUTH_REQUIRED')
  }

  return { response, data }
}

export function getApiErrorMessage(payload, fallbackMessage) {
  if (!payload || typeof payload !== 'object') {
    return fallbackMessage
  }

  if (typeof payload.detail === 'string') {
    return payload.detail
  }

  const [field, value] = Object.entries(payload)[0] ?? []

  if (!field) {
    return fallbackMessage
  }

  const message = Array.isArray(value) ? value[0] : value
  return typeof message === 'string' ? message : fallbackMessage
}
