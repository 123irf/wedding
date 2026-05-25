import { useEffect, useState } from 'react'

import {
  buildAuthHref,
  getRequestedNextPath,
  getStoredAuthSession,
  resolveHashHref,
  storeAuthSession,
} from '../lib/auth'

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000').replace(/\/$/, '')

const authHighlights = [
  'Save bridal and groom picks in one shared account.',
  'Track orders, sizing, and custom design requests in one place.',
  'Move from product discovery to checkout without losing your session.',
]

function formatFieldLabel(field) {
  return field
    .split('_')
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(' ')
}

function getErrorMessage(payload, fallbackMessage) {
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

  if (typeof message !== 'string') {
    return fallbackMessage
  }

  if (field === 'non_field_errors') {
    return message
  }

  return `${formatFieldLabel(field)}: ${message}`
}

export default function AuthPage({ mode }) {
  const isLogin = mode === 'login'
  const redirectPath = getRequestedNextPath()
  const switchHref = buildAuthHref(isLogin ? 'register' : 'login', redirectPath)
  const [formState, setFormState] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
  })
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (getStoredAuthSession()) {
      window.location.hash = resolveHashHref(redirectPath)
    }
  }, [redirectPath])

  const handleFieldChange = (event) => {
    const { name, value } = event.target

    setFormState((currentState) => ({
      ...currentState,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)
    setErrorMessage('')

    const endpoint = isLogin ? '/api/auth/login/' : '/api/auth/register/'
    const payload = isLogin
      ? {
          email: formState.email.trim(),
          password: formState.password,
        }
      : {
          full_name: formState.full_name.trim(),
          email: formState.email.trim(),
          password: formState.password,
          confirm_password: formState.confirm_password,
        }

    try {
      const response = await fetch(`${apiBaseUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        setErrorMessage(
          getErrorMessage(data, isLogin ? 'Unable to sign in right now.' : 'Unable to create your account right now.'),
        )
        return
      }

      storeAuthSession(data)
      window.location.hash = resolveHashHref(redirectPath)
    } catch {
      setErrorMessage('Unable to reach the server. Please check that the Django backend is running.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <section className="auth-panel auth-panel--brand">
          <a className="auth-brand" href="#/">
            <span className="auth-brand__mark">WD</span>
            <span className="auth-brand__copy">
              <strong>WEDORA</strong>
              <span>Celebrate your forever</span>
            </span>
          </a>

          <p className="auth-panel__eyebrow">Wedding marketplace account</p>
          <h1>{isLogin ? 'Pick up your shopping journey where you left it.' : 'Create your shopping account for the full wedding flow.'}</h1>
          <p className="auth-panel__lead">
            Bride, groom, jewellery, decor, and custom design requests all stay connected in one calm checkout-ready space.
          </p>

          <div className="auth-highlights">
            {authHighlights.map((item) => (
              <article className="auth-highlight" key={item}>
                <span className="auth-highlight__bullet" aria-hidden="true" />
                <p>{item}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="auth-panel auth-panel--form">
          <div className="auth-form__header">
            <p className="auth-form__eyebrow">{isLogin ? 'Sign in' : 'Create account'}</p>
            <h2>{isLogin ? 'Welcome back' : 'Start your account'}</h2>
            <p>{isLogin ? 'Use your email and password to continue.' : 'Register once and keep checkout, wishlist, and custom orders in sync.'}</p>
          </div>

          {errorMessage ? <p className="auth-form__error">{errorMessage}</p> : null}

          <form className="auth-form" onSubmit={handleSubmit}>
            {!isLogin ? (
              <label className="auth-form__field">
                <span>Full name</span>
                <input
                  autoComplete="name"
                  name="full_name"
                  onChange={handleFieldChange}
                  placeholder="Aisha Khan"
                  required
                  type="text"
                  value={formState.full_name}
                />
              </label>
            ) : null}

            <label className="auth-form__field">
              <span>Email address</span>
              <input
                autoComplete="email"
                name="email"
                onChange={handleFieldChange}
                placeholder="you@example.com"
                required
                type="email"
                value={formState.email}
              />
            </label>

            <label className="auth-form__field">
              <span>Password</span>
              <input
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                minLength="8"
                name="password"
                onChange={handleFieldChange}
                placeholder="Enter at least 8 characters"
                required
                type="password"
                value={formState.password}
              />
            </label>

            {!isLogin ? (
              <label className="auth-form__field">
                <span>Confirm password</span>
                <input
                  autoComplete="new-password"
                  minLength="8"
                  name="confirm_password"
                  onChange={handleFieldChange}
                  placeholder="Re-enter your password"
                  required
                  type="password"
                  value={formState.confirm_password}
                />
              </label>
            ) : null}

            <button className="auth-form__submit" disabled={isSubmitting} type="submit">
              {isSubmitting ? 'Please wait...' : isLogin ? 'Enter WEDORA' : 'Create account'}
            </button>
          </form>

          <div className="auth-form__footer">
            <p>
              {isLogin ? "Don't have an account yet?" : 'Already have an account?'}{' '}
              <a href={switchHref}>{isLogin ? 'Create one here' : 'Login here'}</a>
            </p>
            <a className="auth-form__back" href={resolveHashHref(redirectPath)}>
              Back to shopping
            </a>
          </div>
        </section>
      </div>
    </main>
  )
}
