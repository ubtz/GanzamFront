import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import './App.css'
import HomePage from './HomePage'
import ImageUploadPage from './ImageUploadPage'
import heroImage from './assets/hero.png'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1/auth'
const SESSION_STORAGE_KEY = 'ganzam-session'

const registerDefaults = {
  phone: '99112233',
  email: 'user@test.com',
  password: 'secret123',
  first_name: 'Test',
  last_name: 'User',
}

const loginDefaults = {
  phone: '99112233',
  password: 'secret123',
}

const initialResult = {
  status: 'idle',
  title: 'Storefront ready',
  message: 'Create an account or sign in to start ordering your favorites.',
  data: null,
}

function readStoredSession() {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const rawSession = window.localStorage.getItem(SESSION_STORAGE_KEY)
    return rawSession ? JSON.parse(rawSession) : null
  } catch {
    return null
  }
}

async function postAuth(path, payload) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  const rawText = await response.text()
  const data = rawText ? JSON.parse(rawText) : null

  if (!response.ok) {
    throw new Error(data?.error ?? `Request failed with status ${response.status}`)
  }

  return data
}

function App() {
  const [registerForm, setRegisterForm] = useState(registerDefaults)
  const [loginForm, setLoginForm] = useState(loginDefaults)
  const [showRegisterPassword, setShowRegisterPassword] = useState(false)
  const [showLoginPassword, setShowLoginPassword] = useState(false)
  const [activeForm, setActiveForm] = useState('register')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [result, setResult] = useState(initialResult)
  const [session, setSession] = useState(() => readStoredSession())
  const navigate = useNavigate()

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    if (session) {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
      return
    }

    window.localStorage.removeItem(SESSION_STORAGE_KEY)
  }, [session])

  const handleRegisterChange = (event) => {
    const { name, value } = event.target
    setRegisterForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleLoginChange = (event) => {
    const { name, value } = event.target
    setLoginForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const submitRegister = async (event) => {
    event.preventDefault()
    setActiveForm('register')
    setIsSubmitting(true)
    setResult({
      status: 'loading',
      title: 'Creating your account',
      message: 'Setting up your shopper profile and saving your details.',
      data: null,
    })

    try {
      const data = await postAuth('/register', registerForm)
      setLoginForm((current) => ({
        ...current,
        phone: registerForm.phone,
        password: registerForm.password,
      }))
      setResult({
        status: 'success',
        title: 'Account created',
        message: 'Your account is ready. Sign in to start shopping and checkout faster.',
        data,
      })
    } catch (error) {
      setResult({
        status: 'error',
        title: 'Could not create account',
        message: error.message,
        data: null,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const submitLogin = async (event) => {
    event.preventDefault()
    setActiveForm('login')
    setIsSubmitting(true)
    setResult({
      status: 'loading',
      title: 'Signing you in',
      message: 'Checking your account and preparing your storefront.',
      data: null,
    })

    try {
      const data = await postAuth('/login', loginForm)
      setSession(data)
      setResult({
        status: 'success',
        title: 'Welcome back',
        message: 'You are signed in and ready to continue your order.',
        data,
      })
      navigate('/home')
    } catch (error) {
      setResult({
        status: 'error',
        title: 'Could not sign in',
        message: error.message,
        data: null,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleLogout = () => {
    setSession(null)
    setResult(initialResult)
    navigate('/')
  }

  const authPage = (
    <main className="page-shell facebook-shell">
      <section className="facebook-brand-panel">
        <div className="facebook-brand-lockup">
          <img className="facebook-logo-image" src={heroImage} alt="Ganzam" />
        </div>
      </section>

      <section className="facebook-auth-panel">
        <div className="auth-switcher" aria-label="Authentication mode">
          <button
            type="button"
            className={activeForm === 'login' ? 'auth-switch-button is-active' : 'auth-switch-button'}
            onClick={() => setActiveForm('login')}
          >
            Sign in
          </button>
          <button
            type="button"
            className={activeForm === 'register' ? 'auth-switch-button is-active' : 'auth-switch-button'}
            onClick={() => setActiveForm('register')}
          >
            Sign up
          </button>
        </div>

        {activeForm === 'login' ? (
          <form
            className="auth-card facebook-login-card is-active"
            onSubmit={submitLogin}
          >
            <div className="card-head">
              <h2>Sign in</h2>
            </div>

            <label>
              <span>Phone</span>
              <input
                name="phone"
                value={loginForm.phone}
                onChange={handleLoginChange}
                placeholder="99112233"
                required
              />
            </label>

            <label>
              <span>Password</span>
              <div className="password-field">
                <input
                  name="password"
                  type={showLoginPassword ? 'text' : 'password'}
                  value={loginForm.password}
                  onChange={handleLoginChange}
                  placeholder="secret123"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowLoginPassword((current) => !current)}
                  aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showLoginPassword}
                >
                  {showLoginPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </label>

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        ) : (
          <form
            className="auth-card facebook-register-card is-open"
            onSubmit={submitRegister}
          >
            <div className="card-head">
              <div className="facebook-register-head">
                <div>
                  <h2>Sign up</h2>
                  <p className="facebook-register-copy">Quick and simple.</p>
                </div>
              </div>
            </div>

            <label>
              <span>Phone</span>
              <input
                name="phone"
                value={registerForm.phone}
                onChange={handleRegisterChange}
                placeholder="99112233"
                required
              />
            </label>

            <label>
              <span>Email</span>
              <input
                name="email"
                type="email"
                value={registerForm.email}
                onChange={handleRegisterChange}
                placeholder="user@test.com"
              />
            </label>

            <label>
              <span>Password</span>
              <div className="password-field">
                <input
                  name="password"
                  type={showRegisterPassword ? 'text' : 'password'}
                  value={registerForm.password}
                  onChange={handleRegisterChange}
                  placeholder="secret123"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowRegisterPassword((current) => !current)}
                  aria-label={showRegisterPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showRegisterPassword}
                >
                  {showRegisterPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </label>

            <div className="facebook-name-row">
              <label>
                <span>First name</span>
                <input
                  name="first_name"
                  value={registerForm.first_name}
                  onChange={handleRegisterChange}
                  placeholder="Test"
                />
              </label>

              <label>
                <span>Last name</span>
                <input
                  name="last_name"
                  value={registerForm.last_name}
                  onChange={handleRegisterChange}
                  placeholder="User"
                />
              </label>
            </div>

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account...' : 'Sign up'}
            </button>
          </form>
        )}

        <aside className={`result-card facebook-result-card result-${result.status}`}>
          <div className="card-head">
            <h2>{result.title}</h2>
          </div>
          <p className="result-message">{result.message}</p>
        </aside>
      </section>
    </main>
  )

  const hasSession = Boolean(session?.user && session?.token)

  return (
    <Routes>
      <Route
        path="/"
        element={hasSession ? <Navigate to="/home" replace /> : authPage}
      />
      <Route
        path="/home"
        element={
          hasSession ? (
            <HomePage session={session} onLogout={handleLogout} />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
      <Route
        path="/upload"
        element={
          hasSession ? (
            <ImageUploadPage session={session} />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
      <Route
        path="*"
        element={<Navigate to={hasSession ? '/home' : '/'} replace />}
      />
    </Routes>
  )
}

export default App
