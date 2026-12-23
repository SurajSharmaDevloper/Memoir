import { EnvelopeSimple, PaperPlaneTilt, ShieldCheck } from '@phosphor-icons/react'
import { useAppTheme } from '@/hooks/useAppTheme'
import Button from '@/components/atoms/Button/Button'
import Badge from '@/components/atoms/Badge/Badge'

const CONTACT_EMAIL = 'surajsharma.devloper@gmail.com'
const FOOTER_BG_IMAGE = 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=80'

export default function Footer() {
  const { dark } = useAppTheme()
  const year = new Date().getFullYear()

  return (
    <footer
      className="relative mt-auto flex flex-col items-center justify-between gap-3 overflow-hidden rounded-2xl px-5 py-3.5 text-xs transition-all duration-200 hover:shadow-lg sm:flex-row"
      style={{
        backgroundImage: `linear-gradient(115deg, rgba(15,23,42,${dark ? '0.50' : '0.40'}) 0%, rgba(30,41,59,${dark ? '0.32' : '0.24'}) 55%, rgba(15,23,42,${dark ? '0.22' : '0.14'}) 100%), url("${FOOTER_BG_IMAGE}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        border: `1px solid ${dark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.20)'}`,
        boxShadow: dark
          ? 'inset 0 1px 0 rgba(255,255,255,0.14), 0 8px 22px -6px rgba(0,0,0,0.48)'
          : 'inset 0 1px 0 rgba(255,255,255,0.18), 0 6px 18px -6px rgba(15,23,42,0.26)',
        color: '#f8fafc',
      }}
    >
      {/* Subtle outlined transparent geometric SVG overlay */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 90"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
      >
        <circle cx="80" cy="45" r="34" stroke="#fcd34d" strokeWidth="1" strokeDasharray="4 4" />
        <circle cx="520" cy="45" r="42" stroke="#93c5fd" strokeWidth="1" />
        <path d="M0 70 Q150 20 300 58 T600 32" stroke="#e2e8f0" strokeWidth="1" />
        <rect x="260" y="14" width="80" height="62" rx="14" stroke="#a5b4fc" strokeWidth="1" />
      </svg>

      <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold transition-transform hover:-translate-y-0.5"
          style={{
            backgroundColor: 'rgba(252,211,77,0.20)',
            color: '#fde68a',
            border: '1px solid rgba(253,230,138,0.45)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <ShieldCheck size={13} weight="duotone" />
          <span>© {year} Memoir</span>
        </span>
        <Badge tone="sage">All rights reserved</Badge>
      </div>

      <div className="relative z-10 flex shrink-0 flex-wrap items-center justify-center gap-2">
        <Button
          href={`mailto:${CONTACT_EMAIL}`}
          variant="blue"
          size="xs"
          leftIcon={<EnvelopeSimple size={13} weight="duotone" />}
        >
          {CONTACT_EMAIL}
        </Button>
        <Button
          to="/contact"
          variant="amber"
          size="xs"
          leftIcon={<PaperPlaneTilt size={13} weight="duotone" />}
        >
          Contact
        </Button>
      </div>
    </footer>
  )
}
