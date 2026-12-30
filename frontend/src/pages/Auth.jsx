import { useState } from 'react'
import { Link } from 'react-router'
import Icon from '../components/Icon'
import InputField from '../components/InputField'
import { forgotPassword, login, register } from '../services/authService'

const headings = {
  login: ['Welcome back!', 'Your next campus journey starts here.'],
  signup: ['Join CoVoitCampus', 'Travel between cities and campuses with trusted students.'],
  forgot: ['Reset your password', 'Enter your email and we will send a recovery link.'],
}
const submitLabels = {
  login: 'Login to CoVoitCampus',
  signup: 'Create Account',
  forgot: 'Send Recovery Link',
}
const strengthLabels = [
  'Weak password',
  'Weak password',
  'Fair password',
  'Good password',
  'Strong password',
]
const strengthColors = [
  'bg-[#d96c6c]',
  'bg-[#d96c6c]',
  'bg-[#e9a85b]',
  'bg-[#7cc4e8]',
  'bg-primary',
]
const textButton = 'font-medium text-primary hover:text-ink'

export default function Auth() {
  const [view, setView] = useState('login')
  const [signupPassword, setSignupPassword] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)

  const score = [
    signupPassword.length >= 6,
    signupPassword.length >= 10,
    /[A-Z]/.test(signupPassword) && /[0-9]/.test(signupPassword),
    /[^A-Za-z0-9]/.test(signupPassword),
  ].filter(Boolean).length

  function switchView(next) {
    setView(next)
    setSignupPassword('')
    setStatus('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const form = Object.fromEntries(new FormData(event.currentTarget))
    if (view === 'signup' && form.password !== form.confirmPassword) {
      setStatus('Your passwords do not match.')
      return
    }
    setStatus('')
    setLoading(true)
    try {
      if (view === 'login') {
        const data = await login({ email: form.email, password: form.password })
        if (!data.access_token) throw new Error('The server did not return a token.')
        localStorage.removeItem('access_token')
        sessionStorage.removeItem('access_token')
        const storage = form.remember ? localStorage : sessionStorage
        storage.setItem('access_token', data.access_token)
        setStatus('You are signed in.')
      } else if (view === 'signup') {
        await register({
          full_name: form.fullName,
          email: form.email,
          phone: form.phone,
          password: form.password,
        })
        switchView('login')
        setStatus('Account created. You can now sign in.')
      } else {
        await forgotPassword(form.email)
        setStatus('If an account exists for this email, a recovery link has been sent.')
      }
    } catch (error) {
      setStatus(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="h-16 shrink-0 border-b border-line bg-white">
        <div className="mx-auto flex h-full w-[min(100%-48px,1104px)] items-center justify-between max-[520px]:w-[calc(100%-32px)] max-[360px]:w-[calc(100%-24px)]">
          <Link
            to="/login"
            aria-label="CoVoitCampus home"
            className="flex items-center gap-2 text-lg font-bold max-[520px]:text-base max-[360px]:gap-1.5 max-[360px]:text-sm"
          >
            <span className="grid size-9 place-items-center rounded-[10px] bg-primary text-white max-[360px]:size-8">
              <Icon name="commute" size={22} />
            </span>
            CoVoitCampus
          </Link>
          <Link
            to="/journeys"
            className={`flex items-center gap-1.5 text-sm max-[520px]:text-[13px] max-[360px]:gap-1 max-[360px]:text-xs ${textButton}`}
          >
            <Icon name="search" size={18} />
            Browse Journeys
          </Link>
        </div>
      </header>

      <main className="grid flex-1 place-items-center px-6 py-8 max-[520px]:px-4 max-[520px]:py-7 max-[360px]:px-3">
        <div className="flex w-full max-w-md flex-col gap-6 max-[520px]:gap-5">
          <div className="text-center">
            <h1 className="mb-1 text-[28px] leading-9 font-bold tracking-tight max-[520px]:text-[26px]">
              {headings[view][0]}
            </h1>
            <p className="text-muted">{headings[view][1]}</p>
          </div>

          <section
            aria-label="Account access"
            className="flex flex-col gap-6 rounded-2xl border border-line bg-white p-8 shadow-sm max-[520px]:gap-5 max-[520px]:px-5 max-[520px]:py-6 max-[360px]:px-4"
          >
            {view !== 'forgot' && (
              <div className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-tab p-1">
                {[
                  ['login', 'Login'],
                  ['signup', 'Create Account'],
                ].map(([key, text]) => (
                  <button
                    key={key}
                    type="button"
                    disabled={loading}
                    aria-pressed={view === key}
                    onClick={() => switchView(key)}
                    className={`min-h-[38px] rounded-lg text-sm font-medium ${view === key ? 'bg-white shadow-sm' : 'text-muted hover:text-ink'}`}
                  >
                    {text}
                  </button>
                ))}
              </div>
            )}

            <form key={view} onSubmit={handleSubmit} className="flex flex-col gap-4">
              {view === 'signup' && (
                <InputField
                  icon="person"
                  label="Full name"
                  name="fullName"
                  autoComplete="name"
                  placeholder="Amine Khelifi"
                />
              )}
              <div
                className={
                  view === 'signup' ? 'grid grid-cols-2 gap-4 max-[520px]:grid-cols-1' : 'contents'
                }
              >
                {view === 'signup' && (
                  <InputField
                    icon="phone"
                    label="Phone number"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="0550 12 34 56"
                  />
                )}
                <InputField
                  icon="mail"
                  label={view === 'login' ? 'Email address' : 'University email'}
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@estin.dz"
                />
              </div>

              {view !== 'forgot' && (
                <InputField
                  icon="lock"
                  label="Password"
                  name="password"
                  type="password"
                  autoComplete={view === 'login' ? 'current-password' : 'new-password'}
                  placeholder={view === 'login' ? 'Enter your password' : 'At least 8 characters'}
                  minLength={view === 'signup' ? 8 : undefined}
                  onChange={(event) => view === 'signup' && setSignupPassword(event.target.value)}
                />
              )}

              {view === 'signup' && (
                <>
                  <div aria-live="polite" className="-mt-3 flex flex-col gap-1 text-xs text-muted">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[0, 1, 2, 3].map((bar) => (
                        <span
                          key={bar}
                          className={`h-1.5 rounded-full ${bar < score ? strengthColors[score] : 'bg-line'}`}
                        />
                      ))}
                    </div>
                    <span>
                      Password strength:{' '}
                      {signupPassword ? strengthLabels[score] : 'Enter a password'}
                    </span>
                  </div>
                  <InputField
                    icon="verified"
                    label="Confirm password"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                  />
                </>
              )}

              {view === 'login' && (
                <div className="flex items-center justify-between gap-2">
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-muted">
                    <input
                      type="checkbox"
                      name="remember"
                      defaultChecked
                      className="size-4 accent-primary"
                    />
                    Remember me
                  </label>
                  <button
                    type="button"
                    onClick={() => switchView('forgot')}
                    className={`text-[13px] ${textButton}`}
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {view === 'forgot' && (
                <p className="-mt-2 text-sm text-muted">
                  We will send a password recovery link to your inbox.
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="min-h-11 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#075985] disabled:opacity-60"
              >
                {loading ? 'Please wait…' : submitLabels[view]}
              </button>

              {view === 'forgot' ? (
                <button
                  type="button"
                  onClick={() => switchView('login')}
                  className={`flex items-center gap-1.5 self-center pt-1 text-sm ${textButton}`}
                >
                  <Icon name="arrowLeft" size={18} />
                  Back to login
                </button>
              ) : (
                <p className="text-center text-sm text-muted">
                  {view === 'login' ? 'New to CoVoitCampus?' : 'Already have an account?'}
                  <button
                    type="button"
                    onClick={() => switchView(view === 'login' ? 'signup' : 'login')}
                    className={`ml-2 ${textButton}`}
                  >
                    {view === 'login' ? 'Create an account' : 'Sign in'}
                  </button>
                </p>
              )}
            </form>

            {status && (
              <p
                role="status"
                className="rounded-lg border border-line bg-page px-3 py-2.5 text-[13px] text-muted"
              >
                {status}
              </p>
            )}
          </section>

          <p className="text-center text-xs text-muted">
            Community • Affordability • Convenience — Verified student carpooling
          </p>
        </div>
      </main>
    </div>
  )
}
