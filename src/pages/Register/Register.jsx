import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { ArrowRight, CheckCircle, EnvelopeSimple, Lock, User, UserPlus } from '@phosphor-icons/react'
import { useAppTheme } from '@/hooks/useAppTheme'
import { useRouteSeo } from '@/hooks/useRouteSeo'
import { setAuthUser } from '@/features/auth/authSlice'
import { getAuthErrorMessage, saveFirebaseUser, signUpLocal } from '@/services/auth/localAuth'
import { firebaseGoogleSignIn } from '@/services/firebase/auth'
import { getMatteCardStyle } from '@/components/molecules/MatteCard/tones'
import Logo from '@/components/atoms/Logo/Logo'
import Button from '@/components/atoms/Button/Button'
import Input from '@/components/atoms/Input/Input'
import GoogleIcon from '@/components/atoms/GoogleIcon/GoogleIcon'

const AUTH_BG = 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80'

export default function Register() {
  useRouteSeo('/register')
  const { dark } = useAppTheme()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const user = await signUpLocal({ name, email, password })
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
      const firebaseUser = await firebaseGoogleSignIn()
      const user = saveFirebaseUser(firebaseUser)
      dispatch(setAuthUser(user))
      navigate('/')
    } catch (err) {
      setError(getAuthErrorMessage(err))
    }
  }

  return (
    <div
      className="flex min-h-dvh items-center justify-center p-4 sm:p-6"
      style={{ backgroundColor: dark ? '#0b1120' : '#f4f6fa', color: dark ? '#f8fafc' : '#263244' }}
    >
      <div
        className="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-3xl shadow-xl lg:grid-cols-12"
        style={getMatteCardStyle('indigo', dark)}
      >
        {/* Left scenic brand showcase (desktop) */}
        <div
          className="relative hidden flex-col justify-between p-8 text-white lg:col-span-5 lg:flex"
          style={{
            backgroundImage: `linear-gradient(155deg, rgba(15,23,42,0.58) 0%, rgba(15,23,42,0.34) 55%, rgba(15,23,42,0.62) 100%), url("${AUTH_BG}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="inline-flex w-fit rounded-xl bg-white/90 px-3 py-1.5 shadow-sm">
            <img src={new URL('@/assets/images/Memoir_Light_logo.png', import.meta.url).href} alt="Memoir" className="h-7 w-auto object-contain" />
          </div>
          <div className="flex flex-col gap-3">
            <h2 className="text-2xl font-bold leading-tight text-white" style={{ textShadow: '0 2px 10px rgba(0,0,0,0.4)' }}>
              Start organizing effortlessly.
            </h2>
            <p className="text-sm text-slate-100/90">
              Create a free account to unlock Dashboard, Reminders, Library, Gallery, Archive, and Bin.
            </p>
            <div className="mt-2 flex flex-col gap-2 text-xs text-slate-100">
              {['Free cloud backup with Firebase', 'Recover deleted items from Bin', 'Indian holidays built into Calendar'].map((pt) => (
                <span key={pt} className="inline-flex items-center gap-2">
                  <CheckCircle size={15} weight="fill" className="text-amber-300" />
                  {pt}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right form panel */}
        <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7">
          <div className="mb-6 flex flex-col items-start gap-2">
            <div className="lg:hidden"><Logo size="md" /></div>
            <h1 className="text-2xl font-bold">Create your account</h1>
            <p className="text-sm opacity-75">Get started with Memoir in seconds — completely free.</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            {error && (
              <p className="rounded-xl border border-red-400/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-500">
                {error}
              </p>
            )}
            <Input
              type="text"
              size="lg"
              label="Full Name"
              required
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              icon={<User size={18} weight="duotone" />}
            />
            <Input
              type="email"
              size="lg"
              label="Email Address"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<EnvelopeSimple size={18} weight="duotone" />}
            />
            <Input
              type="password"
              size="lg"
              label="Password"
              required
              minLength={6}
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<Lock size={18} weight="duotone" />}
            />
            <Button
              type="submit"
              variant="amber"
              size="lg"
              fullWidth
              className="mt-1"
              loading={loading}
              loadingText="Creating…"
              leftIcon={<UserPlus size={18} weight="duotone" />}
            >
              Create Account
            </Button>

            <div className="my-1 flex items-center gap-3 text-[11px] font-semibold uppercase opacity-50">
              <span className="h-px flex-1 bg-current" />
              <span>or</span>
              <span className="h-px flex-1 bg-current" />
            </div>

            <Button
              variant="outline"
              size="lg"
              fullWidth
              leftIcon={<GoogleIcon size={18} />}
              onClick={handleGoogle}
            >
              Continue with Google
            </Button>

            <Button
              to="/guest/notes"
              variant="neutral"
              size="md"
              fullWidth
              rightIcon={<ArrowRight size={15} />}
            >
              Try Guest Mode First
            </Button>
          </form>

          <p className="mt-5 text-center text-xs opacity-75">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-amber-600 underline dark:text-amber-400">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
