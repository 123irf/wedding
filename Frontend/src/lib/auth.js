export const authChangeEvent = 'wedding-auth-change'

const authStorageKey = 'wedding-auth-session'

function isBrowser() {
  return typeof window !== 'undefined'
}

function normalizeHashPath(value) {
  if (!value || value === '#') {
    return '/'
  }

  let normalized = `${value}`.trim()

  if (normalized.startsWith('#')) {
    normalized = normalized.slice(1)
  }

  if (!normalized.startsWith('/')) {
    normalized = `/${normalized.replace(/^\/+/, '')}`
  }

  return normalized || '/'
}

function emitAuthChange() {
  if (!isBrowser()) {
    return
  }

  window.dispatchEvent(new Event(authChangeEvent))
}

export function getCurrentHashPath() {
  if (!isBrowser()) {
    return '/'
  }

  const rawHash = window.location.hash || '#/'
  const [hashPath] = rawHash.split('?')
  return normalizeHashPath(hashPath)
}

export function getRequestedNextPath() {
  if (!isBrowser()) {
    return '/'
  }

  const rawHash = window.location.hash || ''
  const queryIndex = rawHash.indexOf('?')

  if (queryIndex === -1) {
    return '/'
  }

  const params = new URLSearchParams(rawHash.slice(queryIndex + 1))
  return normalizeHashPath(params.get('next') || '/')
}

export function resolveHashHref(path) {
  return `#${normalizeHashPath(path)}`
}

export function buildAuthHref(view, nextPath = getCurrentHashPath()) {
  return `#/${view}?next=${encodeURIComponent(normalizeHashPath(nextPath))}`
}

export function getStoredAuthSession() {
  if (!isBrowser()) {
    return null
  }

  const rawValue = window.localStorage.getItem(authStorageKey)

  if (!rawValue) {
    return null
  }

  try {
    const parsed = JSON.parse(rawValue)

    if (!parsed?.access || !parsed?.refresh || !parsed?.user?.email) {
      window.localStorage.removeItem(authStorageKey)
      return null
    }

    return parsed
  } catch {
    window.localStorage.removeItem(authStorageKey)
    return null
  }
}

export function storeAuthSession(payload) {
  if (!isBrowser()) {
    return null
  }

  const session = {
    access: payload.access,
    refresh: payload.refresh,
    user: payload.user,
  }

  window.localStorage.setItem(authStorageKey, JSON.stringify(session))
  emitAuthChange()
  return session
}

export function clearStoredAuthSession() {
  if (!isBrowser()) {
    return
  }

  window.localStorage.removeItem(authStorageKey)
  emitAuthChange()
}

export function getSessionFirstName(session) {
  const fullName = session?.user?.full_name?.trim()

  if (fullName) {
    return fullName.split(/\s+/)[0]
  }

  return session?.user?.email?.split('@')[0] || 'Account'
}
