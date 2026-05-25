import { useEffect, useState } from 'react'

import loginVisual from '../assets/login imgage.png'
import { getStoredAuthSession, storeAuthSession } from '../lib/auth'
import { getApiErrorMessage, requestJson } from '../lib/api'

const modalHighlights = [
  'All in one place',
  'Save your favourites',
]

function AuthModalIcon({ name, className = '' }) {
  let icon = null

  switch (name) {
    case 'ring':
      icon = (
        <>
          <path d="M9.6 7.3 12 3l2.4 4.3" />
          <path d="M10.4 5.7h3.2" />
          <circle cx="12" cy="13.2" r="5.2" />
        </>
      )
      break
    case 'mail':
      icon = (
        <>
          <path d="M4 6.5h16v11H4z" />
          <path d="m5.5 8 6.5 5 6.5-5" />
        </>
      )
      break
    case 'user':
      icon = (
        <>
          <circle cx="12" cy="8.2" r="3.2" />
          <path d="M5.6 19a6.4 6.4 0 0 1 12.8 0" />
        </>
      )
      break
    case 'lock':
      icon = (
        <>
          <rect x="5.2" y="10.2" width="13.6" height="10" rx="1.6" />
          <path d="M8.6 10V7.8a3.4 3.4 0 1 1 6.8 0V10" />
        </>
      )
      break
    case 'eye':
      icon = (
        <>
          <path d="M2.8 12s3.2-5.2 9.2-5.2S21.2 12 21.2 12 18 17.2 12 17.2 2.8 12 2.8 12Z" />
          <circle cx="12" cy="12" r="2.3" />
        </>
      )
      break
    case 'eyeOff':
      icon = (
        <>
          <path d="M3 3 21 21" />
          <path d="M6.1 6.1A13.8 13.8 0 0 0 2.8 12s3.2 5.2 9.2 5.2c2 0 3.7-.6 5.1-1.4" />
          <path d="M9.9 9.8a3.1 3.1 0 0 0 4.3 4.3" />
          <path d="M12 6.8c6 0 9.2 5.2 9.2 5.2a15.5 15.5 0 0 1-2.6 3.5" />
        </>
      )
      break
    case 'sparkles':
      icon = (
        <>
          <path d="M12 3.8 13.6 8 17.8 9.6 13.6 11.1 12 15.4 10.4 11.1 6.2 9.6 10.4 8 12 3.8Z" />
          <path d="M17.8 4.9 18.3 6l1.2.5-1.2.5-.5 1.2-.6-1.2-1.1-.5 1.1-.5.6-1.1Z" />
        </>
      )
      break
    case 'heart':
      icon = <path d="M12 20s-6-4.1-8.2-7.7C2.1 9.3 3.6 5.8 7 5.8c1.9 0 3.1 1 4 2.3.9-1.3 2.1-2.3 4-2.3 3.4 0 4.9 3.5 3.2 6.5C18 15.9 12 20 12 20Z" />
      break
    default:
      break
  }

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {icon}
    </svg>
  )
}

function getInitialFormState() {
  return {
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
  }
}

export default function AuthModal({ initialMode = 'login', onClose, onSuccess }) {
  const [mode, setMode] = useState(initialMode)
  const [formState, setFormState] = useState(() => getInitialFormState())
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const isLogin = mode === 'login'

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  const resetForMode = (nextMode) => {
    setMode(nextMode)
    setFormState(getInitialFormState())
    setErrorMessage('')
    setIsSubmitting(false)
    setShowPassword(false)
    setShowConfirmPassword(false)
  }

  const handleFieldChange = (event) => {
    const { name, value } = event.target

    setFormState((currentState) => ({
      ...currentState,
      [name]: value,
    }))
  }

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      onClose()
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setIsSubmitting(true)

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
      const { response, data } = await requestJson(endpoint, {
        method: 'POST',
        body: payload,
      })

      if (!response.ok) {
        setErrorMessage(
          getApiErrorMessage(data, isLogin ? 'Unable to sign in right now.' : 'Unable to create your account right now.'),
        )
        return
      }

      storeAuthSession(data)
      onSuccess?.(data ?? getStoredAuthSession())
      onClose()
    } catch {
      setErrorMessage('Unable to reach the server. Please check that the Django backend is running.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div aria-modal="true" className="auth-modal" onClick={handleBackdropClick} role="dialog">
      <div className="auth-modal__dialog">
        <button aria-label="Close login popup" className="auth-modal__close" onClick={onClose} type="button">
          x
        </button>

        <section className="auth-modal__visual">
          <img alt="WEDORA couple welcome visual" className="auth-modal__visual-image" src={loginVisual} />

          <div className="auth-modal__visual-overlay">
            <p className="auth-modal__visual-eyebrow">Welcome to</p>
            <h2>WEDORA</h2>
            <span aria-hidden="true" className="auth-modal__visual-divider">
              <span />
              <span className="auth-modal__visual-divider-mark">♡</span>
              <span />
            </span>
            <p className="auth-modal__visual-copy">
              Keep bridal wear, groom wear, jewellery and all your orders together in one account.
            </p>

            <div className="auth-modal__visual-features">
              {modalHighlights.map((item) => (
                <article className="auth-modal__visual-feature" key={item}>
                  <span aria-hidden="true" className="auth-modal__visual-feature-icon">
                    {item === 'All in one place' ? '👜' : '♥'}
                  </span>
                  <div>
                    <strong>{item}</strong>
                    <p>{item === 'All in one place' ? 'Keep cart and orders synchronized' : 'Save bride & groom selections'}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="auth-modal__content">
          <div className="auth-modal__crest">
            <div className="auth-modal__crest-badge">
              <AuthModalIcon className="auth-modal__crest-icon" name="ring" />
            </div>
          </div>

          <div className="auth-modal__panel">
            <div className="auth-modal__form-head">
              <h3>{isLogin ? 'Sign in to continue' : 'Create your account'}</h3>
              <p>
                {isLogin ? 'New to WEDORA? Create an account to get started.' : 'Join once and keep your shopping journey in sync.'}
              </p>
            </div>

            <div className="auth-modal__tabs auth-modal__tabs--line">
              <button
                className={`auth-modal__tab ${isLogin ? 'is-active' : ''}`.trim()}
                onClick={() => resetForMode('login')}
                type="button"
              >
                Login
              </button>
              <button
                className={`auth-modal__tab ${!isLogin ? 'is-active' : ''}`.trim()}
                onClick={() => resetForMode('register')}
                type="button"
              >
                Sign Up
              </button>
            </div>

            {errorMessage ? <p className="auth-modal__error">{errorMessage}</p> : null}

            <form className="auth-modal__form" onSubmit={handleSubmit}>
              {!isLogin ? (
                <label className="auth-modal__field">
                  <span>Full name</span>
                  <div className="auth-modal__field-shell">
                    <span className="auth-modal__field-icon">
                      <AuthModalIcon className="auth-modal__field-icon-svg" name="user" />
                    </span>
                    <input
                      autoComplete="name"
                      name="full_name"
                      onChange={handleFieldChange}
                      placeholder="Aisha Khan"
                      required
                      type="text"
                      value={formState.full_name}
                    />
                  </div>
                </label>
              ) : null}

              <label className="auth-modal__field">
                <span>Email address</span>
                <div className="auth-modal__field-shell">
                  <span className="auth-modal__field-icon">
                    <AuthModalIcon className="auth-modal__field-icon-svg" name="mail" />
                  </span>
                  <input
                    autoComplete="email"
                    name="email"
                    onChange={handleFieldChange}
                    placeholder="Email address"
                    required
                    type="email"
                    value={formState.email}
                  />
                </div>
              </label>

              <label className="auth-modal__field">
                <span>Password</span>
                <div className="auth-modal__field-shell">
                  <span className="auth-modal__field-icon">
                    <AuthModalIcon className="auth-modal__field-icon-svg" name="lock" />
                  </span>
                  <input
                    autoComplete={isLogin ? 'current-password' : 'new-password'}
                    minLength="8"
                    name="password"
                    onChange={handleFieldChange}
                    placeholder="Password"
                    required
                    type={showPassword ? 'text' : 'password'}
                    value={formState.password}
                  />
                  <button
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="auth-modal__field-end"
                    onClick={() => setShowPassword((currentValue) => !currentValue)}
                    type="button"
                  >
                    <AuthModalIcon className="auth-modal__field-icon-svg" name={showPassword ? 'eyeOff' : 'eye'} />
                  </button>
                </div>
              </label>

              {!isLogin ? (
                <label className="auth-modal__field">
                  <span>Confirm password</span>
                  <div className="auth-modal__field-shell">
                    <span className="auth-modal__field-icon">
                      <AuthModalIcon className="auth-modal__field-icon-svg" name="lock" />
                    </span>
                    <input
                      autoComplete="new-password"
                      minLength="8"
                      name="confirm_password"
                      onChange={handleFieldChange}
                      placeholder="Confirm password"
                      required
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={formState.confirm_password}
                    />
                    <button
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      className="auth-modal__field-end"
                      onClick={() => setShowConfirmPassword((currentValue) => !currentValue)}
                      type="button"
                    >
                      <AuthModalIcon className="auth-modal__field-icon-svg" name={showConfirmPassword ? 'eyeOff' : 'eye'} />
                    </button>
                  </div>
                </label>
              ) : null}

              {isLogin ? (
                <div className="auth-modal__options">
                  <label className="auth-modal__checkbox">
                    <input type="checkbox" />
                    <span>Remember me</span>
                  </label>

                  <button className="auth-modal__link" type="button">
                    Forgot password?
                  </button>
                </div>
              ) : null}

              <button className="auth-modal__submit" disabled={isSubmitting} type="submit">
                {isSubmitting ? 'Please wait...' : isLogin ? 'Login' : 'Sign Up'}
              </button>
            </form>

            <div className="auth-modal__social">
              <p className="auth-modal__social-label">or continue with</p>

              <button className="auth-modal__social-button" type="button">
                <span className="auth-modal__social-mark auth-modal__social-mark--google">G</span>
                <span>Continue with Google</span>
              </button>

              <button className="auth-modal__social-button" type="button">
                <span className="auth-modal__social-mark auth-modal__social-mark--facebook">f</span>
                <span>Continue with Facebook</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
