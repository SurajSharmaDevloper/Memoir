import { EnvelopeSimple, PaperPlaneTilt, ShieldCheck } from '@phosphor-icons/react'
import { useAppTheme } from '@/hooks/useAppTheme'
import Button from '@/components/atoms/Button/Button'
import Badge from '@/components/atoms/Badge/Badge'

const CONTACT_EMAIL = 'surajsharma.devloper@gmail.com'

export default function Footer() {
  const { dark } = useAppTheme()
  const year = new Date().getFullYear()

  return (
    <footer
      className="mt-auto flex flex-col items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs transition-all duration-200 hover:shadow-md sm:flex-row"
      style={{
        background: dark
          ? 'linear-gradient(110deg, rgba(42,74,128,0.28) 0%, rgba(67,50,128,0.26) 50%, rgba(120,86,30,0.22) 100%)'
          : 'linear-gradient(110deg, #eff4fb 0%, #f3f1fb 52%, #fcf7ec 100%)',
        border: `1px solid ${dark ? 'rgba(138,178,236,0.28)' : '#cedcf0'}`,
        boxShadow: dark
          ? 'inset 0 1px 0 rgba(255,255,255,0.12), 0 6px 18px -6px rgba(0,0,0,0.40)'
          : 'inset 0 1px 0 rgba(255,255,255,0.85), 0 4px 12px -4px rgba(15,23,42,0.06)',
        color: dark ? '#e2e8f0' : '#334155',
      }}
    >
      <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold transition-transform hover:-translate-y-0.5"
          style={{
            backgroundColor: dark ? 'rgba(252,211,77,0.18)' : '#fef3c7',
            color: dark ? '#fde68a' : '#78350f',
            border: `1px solid ${dark ? 'rgba(253,230,138,0.35)' : '#fcd34d'}`,
          }}
        >
          <ShieldCheck size={13} weight="duotone" />
          <span>© {year} Memoir</span>
        </span>
        <Badge tone="sage">All rights reserved</Badge>
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-center gap-2">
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
