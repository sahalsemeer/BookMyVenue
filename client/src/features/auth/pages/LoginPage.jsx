import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import SiteNavbar from '../../../components/layout/SiteNavbar.jsx'
import { Button, TextField } from '../../../components/ui/index.js'
import api from '../../../services/api.js'
import { setUser } from '../../../redux/userSlice.js'

function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isSignUp = mode === 'signup'

  function switchMode(nextMode) {
    setMode(nextMode)
    setPassword('')
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const endpoint = isSignUp ? '/signup' : '/login'
      const payload = isSignUp ? { name, email, password } : { email, password }
      const response = await api.post(endpoint, payload)
      const signedInUser = response.data?.user || { name: isSignUp ? name : '', email }

      try {
        localStorage.setItem('user', JSON.stringify(signedInUser))
      } catch {
        // Authentication succeeded even if this browser blocks local storage.
      }

      dispatch(setUser(signedInUser))
      navigate('/', { replace: true })
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.response?.data?.error ||
        requestError.message ||
        'We could not complete your request. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="app-shell">
      <SiteNavbar />

      <main className="content-container auth-main">
        <section className="auth-card" aria-labelledby="auth-heading">
          <p className="eyebrow">BookMyVenue</p>
          <h1 id="auth-heading">{isSignUp ? 'Create an account' : 'Log in'}</h1>
          <p className="auth-card__intro">
            {isSignUp
              ? 'Create your account to find and book the right venue.'
              : 'Welcome back. Log in to continue to BookMyVenue.'}
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            {isSignUp && (
              <TextField
                autoComplete="name"
                label="Name"
                name="name"
                onChange={(event) => setName(event.target.value)}
                required
                value={name}
              />
            )}
            <TextField
              autoComplete="email"
              label="Email"
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
            <TextField
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              label="Password"
              name="password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />

            {error && <p className="auth-form__error" role="alert">{error}</p>}

            <Button className="auth-form__submit" disabled={isSubmitting} type="submit">
              {isSubmitting
                ? (isSignUp ? 'Creating account…' : 'Logging in…')
                : (isSignUp ? 'Create account' : 'Log in')}
            </Button>
          </form>

          <p className="auth-mode-switch">
            {isSignUp ? 'Already have an account?' : 'Don’t have an account?'}{' '}
            <button
              disabled={isSubmitting}
              onClick={() => switchMode(isSignUp ? 'login' : 'signup')}
              type="button"
            >
              {isSignUp ? 'Log in' : 'Sign up'}
            </button>
          </p>
        </section>
      </main>
    </div>
  )
}

export default LoginPage
