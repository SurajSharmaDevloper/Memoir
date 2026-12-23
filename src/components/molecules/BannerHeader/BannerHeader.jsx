import { useAppTheme } from '@/hooks/useAppTheme'

export const PAGE_BANNERS = {
  notes: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1600&q=80',
  todos: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=80',
  calendar: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80',
  reminders: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1600&q=80',
  library: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1600&q=80',
  gallery: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1600&q=80',
  archived: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1600&q=80',
  bin: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=1600&q=80',
}

export default function BannerHeader({ image, badge, title, subtitle, icon, actions, minHeight = 'min-h-[124px]', className = '' }) {
  const { dark } = useAppTheme()

  return (
    <header
      className={`flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center ${minHeight} ${className}`}
      style={{
        backgroundColor: '#1e3a5f',
        backgroundImage: `linear-gradient(120deg, rgba(15,23,42,${dark ? '0.44' : '0.34'}) 0%, rgba(15,23,42,${dark ? '0.24' : '0.18'}) 55%, rgba(15,23,42,${dark ? '0.10' : '0.06'}) 100%), url("${image}"), linear-gradient(125deg, #2563eb 0%, #5b46b8 55%, #b45309 100%)`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        border: `1px solid ${dark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.18)'}`,
        boxShadow: dark
          ? 'inset 0 1px 0 rgba(255,255,255,0.14), 0 8px 20px -6px rgba(0,0,0,0.45)'
          : 'inset 0 1px 0 rgba(255,255,255,0.18), 0 6px 18px -6px rgba(15,23,42,0.28)',
      }}
    >
      <div className="flex min-w-0 items-center gap-4">
        {icon && (
          <span
            className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-amber-300"
            style={{
              backgroundColor: 'rgba(255,255,255,0.12)',
              border: '1px solid rgba(255,255,255,0.22)',
              backdropFilter: 'blur(8px)',
            }}
          >
            {icon}
          </span>
        )}
        <div className="flex min-w-0 flex-col gap-1">
          {badge && (
            <span
              className="inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-amber-200"
              style={{
                backgroundColor: 'rgba(251,191,36,0.18)',
                border: '1px solid rgba(251,191,36,0.40)',
              }}
            >
              {badge}
            </span>
          )}
          <h1
            className="truncate text-2xl font-bold tracking-tight text-slate-50 sm:text-[26px]"
            style={{ textShadow: '0 2px 10px rgba(15,23,42,0.45)' }}
          >
            {title}
          </h1>
          {subtitle && (
            <p
              className="max-w-2xl text-sm text-slate-100"
              style={{ textShadow: '0 1px 6px rgba(15,23,42,0.45)' }}
            >
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {actions}
        </div>
      )}
    </header>
  )
}
