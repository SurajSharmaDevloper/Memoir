import { useState } from 'react'
import { CheckCircle, EnvelopeSimple, PaperPlaneTilt } from '@phosphor-icons/react'
import { useAppTheme } from '@/hooks/useAppTheme'
import BannerHeader, { PAGE_BANNERS } from '@/components/molecules/BannerHeader/BannerHeader'
import WidgetCard from '@/components/molecules/WidgetCard/WidgetCard'
import Button from '@/components/atoms/Button/Button'

const CONTACT_EMAIL = 'surajsharma.devloper@gmail.com'

export default function Contact() {
  const { dark } = useAppTheme()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)

  const inputCls = 'h-10 w-full rounded-xl px-3.5 text-sm outline-none focus:ring-2 focus:ring-amber-400'
  const inputStyle = {
    backgroundColor: dark ? 'rgba(15,23,42,0.55)' : '#ffffff',
    color: dark ? '#f8fafc' : '#263244',
    border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}`,
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!message.trim()) return
    const subject = encodeURIComponent(`Memoir Inquiry from ${name.trim() || 'User'}`)
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`)
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`
    setSent(true)
  }

  return (
    <div className="flex flex-col gap-5">
      <BannerHeader
        image={PAGE_BANNERS.library}
        icon={<EnvelopeSimple size={24} weight="duotone" />}
        title="Contact"
        subtitle="Questions, feedback, or support — reach out directly anytime."
        actions={
          <Button href={`mailto:${CONTACT_EMAIL}`} variant="amber" leftIcon={<EnvelopeSimple size={16} weight="duotone" />}>
            Email Directly
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <WidgetCard className="lg:col-span-7" tone="blue" title="Send a Message" icon={<PaperPlaneTilt size={18} weight="duotone" />}>
          {sent ? (
            <div className="flex flex-col items-center gap-2 py-6 text-center">
              <CheckCircle size={32} weight="duotone" className="text-emerald-500" />
              <p className="text-sm font-semibold">Your email client has been opened.</p>
              <Button size="sm" variant="neutral" onClick={() => { setSent(false); setName(''); setEmail(''); setMessage('') }}>
                Send another
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputCls}
                  style={inputStyle}
                />
                <input
                  type="email"
                  placeholder="Your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputCls}
                  style={inputStyle}
                />
              </div>
              <textarea
                rows={4}
                required
                placeholder="Write your message…"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl p-3.5 text-sm outline-none focus:ring-2 focus:ring-amber-400"
                style={inputStyle}
              />
              <div>
                <Button type="submit" variant="amber" leftIcon={<PaperPlaneTilt size={16} weight="duotone" />}>
                  Send Message
                </Button>
              </div>
            </form>
          )}
        </WidgetCard>

        <WidgetCard className="lg:col-span-5" tone="indigo" title="Direct Details" icon={<EnvelopeSimple size={18} weight="duotone" />}>
          <div className="flex flex-col gap-3 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase opacity-65">Email</p>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-semibold hover:underline"
                style={{ color: dark ? '#93c5fd' : '#2563eb' }}
              >
                {CONTACT_EMAIL}
              </a>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase opacity-65">Product</p>
              <p className="font-medium">Memoir — Your Life, Organized</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase opacity-65">Response Time</p>
              <p className="opacity-80">Usually within 24–48 hours.</p>
            </div>
          </div>
        </WidgetCard>
      </div>
    </div>
  )
}
