import { Link } from 'react-router-dom'
import { useAppTheme } from '@/hooks/useAppTheme'
import { getMatteCardStyle, getMattePanelStyle } from '@/components/molecules/MatteCard/tones'
import Badge from '@/components/atoms/Badge/Badge'

export default function StatCard({ sub, value, label, hint, icon, tone = 'blue', to, onClick }) {
  const { dark } = useAppTheme()
  const cardStyle = getMatteCardStyle(tone, dark)
  const panelStyle = getMattePanelStyle(tone, dark)
  const className = 'group flex h-full flex-col gap-3 rounded-2xl p-4 transition-transform hover:-translate-y-0.5 no-underline'

  const inner = (
    <>
      <p
        className="truncate text-left text-[11px] font-semibold uppercase tracking-wider"
        style={{ color: dark ? '#cbd5e1' : '#475569' }}
      >
        {sub}
      </p>
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105"
          style={panelStyle}
        >
          {icon}
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
          <div className="flex min-w-0 items-baseline gap-2">
            <span
              className="shrink-0 text-[26px] font-bold leading-tight tabular-nums"
              style={{ color: dark ? '#f8fafc' : '#263244' }}
            >
              {value}
            </span>
            <span
              className="truncate text-sm font-semibold"
              style={{ color: dark ? '#e2e8f0' : '#334155' }}
            >
              {label}
            </span>
          </div>
          {hint && <Badge tone={tone}>{hint}</Badge>}
        </div>
      </div>
    </>
  )

  if (to) {
    return (
      <Link to={to} className={className} style={cardStyle} onClick={onClick}>
        {inner}
      </Link>
    )
  }

  return (
    <article className={className} style={cardStyle} onClick={onClick}>
      {inner}
    </article>
  )
}
