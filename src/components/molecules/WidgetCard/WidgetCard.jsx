import { useAppTheme } from '@/hooks/useAppTheme'
import { getMatteCardStyle, getMattePanelStyle } from '@/components/molecules/MatteCard/tones'

export default function WidgetCard({ title, subtitle, icon, tone = 'blue', action, className = '', children }) {
  const { dark } = useAppTheme()
  const cardStyle = getMatteCardStyle(tone, dark)
  const panelStyle = getMattePanelStyle(tone, dark)

  return (
    <section className={`flex flex-col gap-4 rounded-2xl p-5 ${className}`} style={cardStyle}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {icon && (
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl" style={panelStyle}>
                {icon}
              </span>
            )}
            <div className="min-w-0">
              {title && (
                <h2 className="truncate text-base font-bold" style={{ color: dark ? '#f8fafc' : '#263244' }}>
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="truncate text-xs" style={{ color: dark ? '#cbd5e1' : '#475569' }}>
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
        </div>
      )}
      {children}
    </section>
  )
}
