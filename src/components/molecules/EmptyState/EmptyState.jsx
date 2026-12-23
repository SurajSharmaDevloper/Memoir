import { useAppTheme } from '@/hooks/useAppTheme'
import { getMatteCardStyle } from '@/components/molecules/MatteCard/tones'

export default function EmptyState({ icon, title, description, action, tone = 'blue' }) {
  const { dark } = useAppTheme()

  return (
    <div
      className="col-span-full flex flex-col items-center justify-center gap-3 rounded-2xl p-10 text-center"
      style={getMatteCardStyle(tone, dark)}
    >
      {icon && (
        <span
          className="grid h-14 w-14 place-items-center rounded-2xl"
          style={{
            backgroundColor: dark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.75)',
            color: dark ? '#cbd5e1' : '#475569',
            border: `1px solid ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.10)'}`,
          }}
        >
          {icon}
        </span>
      )}
      <h3 className="text-base font-bold" style={{ color: dark ? '#f8fafc' : '#0f172a' }}>
        {title}
      </h3>
      {description && (
        <p className="max-w-md text-sm" style={{ color: dark ? '#cbd5e1' : '#475569' }}>
          {description}
        </p>
      )}
      {action && <div className="mt-1">{action}</div>}
    </div>
  )
}
