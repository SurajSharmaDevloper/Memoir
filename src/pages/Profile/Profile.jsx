import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { Camera, FloppyDisk, ShareNetwork, ShieldCheck, SignOut, UserCircle } from '@phosphor-icons/react'
import { useAuth } from '@/hooks/useAuth'
import { useAppTheme } from '@/hooks/useAppTheme'
import { setAuthUser } from '@/features/auth/authSlice'
import { signOutLocal } from '@/services/auth/localAuth'
import { loadUserProfile, saveUserProfile } from '@/services/firebase/profile'
import { auth } from '@/services/firebase/auth'
import WidgetCard from '@/components/molecules/WidgetCard/WidgetCard'
import Button from '@/components/atoms/Button/Button'
import { getMatteCardStyle } from '@/components/molecules/MatteCard/tones'

export default function Profile() {
  const { user } = useAuth()
  const { dark, toggleTheme } = useAppTheme()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const uid = user?.uid

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    age: '',
    countryCode: '+91',
    phone: '',
    country: '',
    city: '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
    bio: '',
    avatar: '',
    socialLinks: { website: '', github: '', linkedin: '', x: '', instagram: '' },
  })
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!uid) return
    loadUserProfile(uid).then((p) => {
      if (!p) return
      const parts = String(p.displayName || user?.name || '').trim().split(/\s+/)
      setForm((prev) => ({
        ...prev,
        firstName: p.firstName || parts[0] || '',
        lastName: p.lastName || parts.slice(1).join(' ') || '',
        age: p.age ?? '',
        countryCode: p.countryCode || '+91',
        phone: p.phone || '',
        country: p.country || '',
        city: p.city || '',
        timezone: p.timezone || prev.timezone,
        bio: p.bio || '',
        avatar: p.avatar || auth.currentUser?.photoURL || user?.photoURL || '',
        socialLinks: { ...prev.socialLinks, ...(p.socialLinks || {}) },
      }))
    }).catch(() => {})
  }, [uid, user?.name])

  const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))
  const updateSocial = (key, value) => setForm((prev) => ({ ...prev, socialLinks: { ...prev.socialLinks, [key]: value } }))

  const handleSave = async () => {
    if (!auth.currentUser) return
    setSaving(true)
    setStatus('')
    try {
      const displayName = `${form.firstName} ${form.lastName}`.trim() || user?.name || 'Memoir User'
      await saveUserProfile(auth.currentUser, { ...form, displayName })
      setStatus('Profile saved!')
    } catch (err) {
      setStatus(err.message || 'Could not save profile.')
    } finally {
      setSaving(false)
    }
  }

  const inputCls = 'h-10 w-full rounded-xl px-3.5 text-sm outline-none focus:ring-2 focus:ring-amber-400'
  const inputStyle = {
    backgroundColor: dark ? 'rgba(15,23,42,0.55)' : '#ffffff',
    color: dark ? '#f8fafc' : '#0f172a',
    border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}`,
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Clean geometric line-art header (no stock photo) */}
      <header
        className="flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center"
        style={getMatteCardStyle('indigo', dark)}
      >
        <div className="flex items-center gap-4">
          <div className="relative h-16 w-16 shrink-0">
            {form.avatar ? (
              <img src={form.avatar} alt="Avatar" referrerPolicy="no-referrer" className="h-16 w-16 rounded-2xl object-cover" />
            ) : (
              <div className="grid h-16 w-16 place-items-center rounded-2xl bg-indigo-500/20 text-indigo-400">
                <UserCircle size={40} weight="duotone" />
              </div>
            )}
            <label className="absolute -bottom-1 -right-1 grid h-7 w-7 cursor-pointer place-items-center rounded-lg bg-amber-300 text-amber-950 shadow">
              <Camera size={14} weight="bold" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (!f) return
                  const reader = new FileReader()
                  reader.onload = () => updateField('avatar', String(reader.result))
                  reader.readAsDataURL(f)
                }}
              />
            </label>
          </div>
          <div>
            <h1 className="text-2xl font-bold">{`${form.firstName} ${form.lastName}`.trim() || user?.name || 'Your Profile'}</h1>
            <p className="text-sm opacity-75">{user?.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {status && <span className="text-xs font-semibold text-emerald-500">{status}</span>}
          <Button variant="amber" loading={saving} loadingText="Saving…" leftIcon={<FloppyDisk size={16} weight="duotone" />} onClick={handleSave}>
            Save profile
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <WidgetCard className="lg:col-span-7" tone="blue" title="Personal Information" icon={<UserCircle size={18} weight="duotone" />}>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase opacity-70">First Name</label>
              <input className={inputCls} style={inputStyle} value={form.firstName} onChange={(e) => updateField('firstName', e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase opacity-70">Last Name</label>
              <input className={inputCls} style={inputStyle} value={form.lastName} onChange={(e) => updateField('lastName', e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase opacity-70">Email (read-only)</label>
              <input className={`${inputCls} opacity-70`} style={inputStyle} value={user?.email || ''} readOnly />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase opacity-70">Age</label>
              <input type="number" className={inputCls} style={inputStyle} value={form.age} onChange={(e) => updateField('age', e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase opacity-70">Mobile Number</label>
              <div className="flex min-w-0 gap-2">
                <input
                  className="h-10 w-20 shrink-0 rounded-xl px-2.5 text-center text-sm outline-none focus:ring-2 focus:ring-amber-400"
                  style={inputStyle}
                  value={form.countryCode}
                  onChange={(e) => updateField('countryCode', e.target.value)}
                />
                <input
                  className="h-10 min-w-0 flex-1 rounded-xl px-3.5 text-sm outline-none focus:ring-2 focus:ring-amber-400"
                  style={inputStyle}
                  placeholder="Mobile number"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase opacity-70">Timezone</label>
              <input className={inputCls} style={inputStyle} value={form.timezone} onChange={(e) => updateField('timezone', e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase opacity-70">Country</label>
              <input className={inputCls} style={inputStyle} value={form.country} onChange={(e) => updateField('country', e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase opacity-70">City</label>
              <input className={inputCls} style={inputStyle} value={form.city} onChange={(e) => updateField('city', e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold uppercase opacity-70">Bio ({form.bio.length}/500)</label>
              <textarea
                rows={3}
                maxLength={500}
                className="w-full rounded-xl p-3.5 text-sm outline-none focus:ring-2 focus:ring-amber-400"
                style={inputStyle}
                value={form.bio}
                onChange={(e) => updateField('bio', e.target.value)}
              />
            </div>
          </div>
        </WidgetCard>

        <div className="flex flex-col gap-5 lg:col-span-5">
          <WidgetCard tone="indigo" title="Social Links" icon={<ShareNetwork size={18} weight="duotone" />}>
            <div className="flex flex-col gap-3">
              {['website', 'github', 'linkedin', 'x', 'instagram'].map((k) => (
                <div key={k}>
                  <label className="mb-1 block text-xs font-semibold uppercase opacity-70">{k}</label>
                  <input
                    className={inputCls}
                    style={inputStyle}
                    placeholder={`https://${k === 'website' ? 'yourwebsite.com' : `${k}.com/username`}`}
                    value={form.socialLinks[k] || ''}
                    onChange={(e) => updateSocial(k, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </WidgetCard>

          <WidgetCard tone="coral" title="Appearance & Account" icon={<ShieldCheck size={18} weight="duotone" />}>
            <div className="flex flex-wrap gap-2.5">
              <Button variant="neutral" onClick={toggleTheme}>
                Switch to {dark ? 'Light' : 'Dark'} Mode
              </Button>
              <Button
                variant="coral"
                leftIcon={<SignOut size={16} weight="duotone" />}
                onClick={async () => {
                  await signOutLocal()
                  dispatch(setAuthUser(null))
                  navigate('/login')
                }}
              >
                Sign out
              </Button>
            </div>
          </WidgetCard>
        </div>
      </div>
    </div>
  )
}
