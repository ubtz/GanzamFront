import { useState } from 'react'
import './App.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1/auth'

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
  title: 'Ready to test',
  message: 'Register a user first, then log in with the same phone and password.',
  data: null,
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
  const [activeForm, setActiveForm] = useState('register')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [result, setResult] = useState(initialResult)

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
      title: 'Creating user',
      message: 'Sending register request to GanzamApi...',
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
        title: 'Register success',
        message: 'The API returned a token and user object.',
        data,
      })
    } catch (error) {
      setResult({
        status: 'error',
        title: 'Register failed',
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
      title: 'Logging in',
      message: 'Sending login request to GanzamApi...',
      data: null,
    })

    try {
      const data = await postAuth('/login', loginForm)
      setResult({
        status: 'success',
        title: 'Login success',
        message: 'Credentials matched and the API returned a fresh token.',
        data,
      })
    } catch (error) {
      setResult({
        status: 'error',
        title: 'Login failed',
        message: error.message,
        data: null,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="page-shell">
      <section className="intro-panel">
        <p className="eyebrow">Ganzam auth playground</p>
        <h1>Test login and register from the real API contract.</h1>
        <p className="lead">
          This page uses the same payloads as <code>GanzamApi</code>:
          register with phone, email, password, first name, and last name;
          log in with phone and password.
        </p>

        <div className="api-card">
          <div>
            <span className="meta-label">API base</span>
            <strong>{API_BASE_URL}</strong>
          </div>
          <p>
            Vite is configured to proxy <code>/api</code> requests to
            <code> http://localhost:2323</code>.
          </p>
        </div>
      </section>

      <section className="workspace">
        <div className="forms-grid">
          <form
            className={`auth-card ${activeForm === 'register' ? 'is-active' : ''}`}
            onSubmit={submitRegister}
          >
            <div className="card-head">
              <p className="card-kicker">POST /register</p>
              <h2>Register</h2>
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
              <input
                name="password"
                type="password"
                value={registerForm.password}
                onChange={handleRegisterChange}
                placeholder="secret123"
                required
              />
            </label>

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

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting && activeForm === 'register' ? 'Registering...' : 'Create test user'}
            </button>
          </form>

          <form
            className={`auth-card ${activeForm === 'login' ? 'is-active' : ''}`}
            onSubmit={submitLogin}
          >
            <div className="card-head">
              <p className="card-kicker">POST /login</p>
              <h2>Login</h2>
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
              <input
                name="password"
                type="password"
                value={loginForm.password}
                onChange={handleLoginChange}
                placeholder="secret123"
                required
              />
            </label>

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting && activeForm === 'login' ? 'Logging in...' : 'Test login'}
            </button>
          </form>
        </div>

        <aside className={`result-card result-${result.status}`}>
          <div className="card-head">
            <p className="card-kicker">API response</p>
            <h2>{result.title}</h2>
          </div>
          <p className="result-message">{result.message}</p>
          <pre>{JSON.stringify(result.data, null, 2) ?? 'No response yet.'}</pre>
        </aside>
      </section>
    </main>
  )
}

export default App
