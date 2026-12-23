import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { GoogleLogo, SignIn } from '@phosphor-icons/react'
import { useAppTheme } from '@/hooks/useAppTheme'
import { setAuthUser } from '@/features/auth/authSlice'
import { getAuthErrorMessage, saveFirebaseUser, signInLocal } from '@/services/auth/localAuth'
import { firebaseGoogleSignIn } from '@/services/firebase/auth'
import { getMatteCardStyle } from '@/components/molecules/MatteCard/tones'
import Logo from '@/components/atoms/Logo/Logo'
import Button from '@/components/atoms/Button/Button'

export default function Login() {
  const { dark } = useAppTheme()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const user = await signInLocal({ email, password })
      dispatch(setAuthUser(user))
      navigate('/')
    } catch (err) {
      setError(getAuthErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setError('')
    try {
      const cred = await firebaseGoogleSignIn()
      const user = saveFirebaseUser(cred.user)
      dispatch(setAuthUser(user))
      navigate('/')
    } catch (err) {
      setError(getAuthErrorMessage(err))
    }
  }

  return (
    <div
      className="flex min-h-dvh items-center justify-center p-4"
      style={{ backgroundColor: dark ? '#0b1120' : '#f4f6fa', color: dark ? '#f8fafc' : '#0f172a' }}
    >
      <div className="w-full max-w-md rounded-3xl p-8" style={getMatteCardStyle('blue', dark)}>
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <Logo size="lg" />
          <p className="text-sm opacity-75">Sign in to your calm, organized workspace.</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {error && <p className="rounded-xl bg-red-500/15 px-3 py-2 text-xs font-medium text-red-500">{error}</p>}
          <input
            type="email"
            required
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-11 rounded-xl px-4 text-sm outline-none focus:ring-2 focus:ring-amber-400"
            style={{ backgroundColor: dark ? 'rgba(15,23,42,0.6)' : '#fff', border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}` }}
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-11 rounded-xl px-4 text-sm outline-none focus:ring-2 focus:ring-amber-400"
            style={{ backgroundColor: dark ? 'rgba(15,23,42,0.6)' : '#fff', border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}` }}
          />
          <Button type="submit" variant="amber" size="lg" fullWidth loading={loading} loadingText="Signing in…" leftIcon={<SignIn size={18} weight="duotone" />}>
            Sign In
          </Button>
          <Button variant="outline" size="lg" fullWidth leftIcon={<GoogleLogo size={18} weight="bold" />} onClick={handleGoogle}>
            Continue with Google
          </Button>
        </form>

        <p className="mt-5 text-center text-xs opacity-75">
          New to Memoir?{' '}
          <Link to="/register" className="font-semibold text-amber-500 underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
