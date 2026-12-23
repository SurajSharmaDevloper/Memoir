import { useAppTheme } from '@/hooks/useAppTheme'

/**
 * Single unified Input atom for the entire Memoir React app.
 * Automatically adapts to light/dark theme with consistent height, border, and focus ring.
 */
export default function Input({
  label,
  icon,
  size = 'md',
  className = '',
  inputClassName = '',
  style,
  ...props
}) {
  const { dark } = useAppTheme()
  const heightCls = size === 'sm' ? 'h-9 text-xs' : size === 'lg' ? 'h-11 text-sm' : 'h-10 text-sm'

  const inputEl = (
    <span className={`relative block min-w-0 flex-1 ${label ? '' : className}`}>
      {icon && (
        <span
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 inline-flex items-center"
          style={{ color: dark ? '#94a3b8' : '#64748b' }}
        >
          {icon}
        </span>
      )}
      <input
        {...props}
        className={`${heightCls} w-full rounded-xl ${icon ? 'pl-10 pr-3.5' : 'px-3.5'} outline-none transition-shadow focus:ring-2 focus:ring-amber-400 disabled:opacity-60 read-only:opacity-70 ${inputClassName}`}
        style={{
          backgroundColor: dark ? 'rgba(15, 23, 42, 0.55)' : '#ffffff',
          color: dark ? '#f8fafc' : '#263244',
          border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'}`,
          ...style,
        }}
      />
    </span>
  )

  if (!label) return inputEl

  return (
    <label className={`flex min-w-0 flex-col gap-1 ${className}`}>
      <span
        className="text-xs font-semibold uppercase tracking-wide opacity-75"
        style={{ color: dark ? '#e2e8f0' : '#334155' }}
      >
        {label}
      </span>
      {inputEl}
    </label>
  )
}
