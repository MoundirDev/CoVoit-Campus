import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import InputField from '../components/InputField'
import { setNewPassword } from '../services/authService'

export default function SetNewPassword() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const token = params.get('token')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const form = Object.fromEntries(new FormData(event.currentTarget))
    if (form.password !== form.confirmPassword) {
      setStatus('Your passwords do not match.')
      return
    }
    setStatus('')
    setLoading(true)
    try {
      await setNewPassword(token, form.password)
      navigate('/login', {
        replace: true,
        state: { message: 'Password updated. You can now sign in.' },
      })
    } catch (error) {
      setStatus(error.message)
      setLoading(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-8">
      <section className="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-line bg-white p-8 shadow-sm">
        <h1 className="text-center text-2xl font-bold">Set a new password</h1>
        {token ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <InputField
              icon="lock"
              label="New password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              minLength={8}
            />
            <InputField
              icon="verified"
              label="Confirm password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
            />
            <button
              type="submit"
              disabled={loading}
              className="min-h-11 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-[#075985] disabled:opacity-60"
            >
              {loading ? 'Please wait…' : 'Save new password'}
            </button>
          </form>
        ) : (
          <p className="text-center text-sm text-muted">This reset link is not valid.</p>
        )}
        {status && (
          <p role="alert" className="rounded-lg border border-line bg-page px-3 py-2.5 text-sm">
            {status}
          </p>
        )}
        <Link to="/login" className="text-center text-sm font-medium text-primary">
          Back to login
        </Link>
      </section>
    </main>
  )
}
