import { useAppTheme } from '@/hooks/useAppTheme'
import { MATTE_TONES } from '@/components/molecules/MatteCard/tones'

export default function Badge({ children, tone = 'blue', className = '' }) {
  const { dark } = useAppTheme()
  const t = MATTE_TONES[tone] || MATTE_TONES.blue

  return (
    <span
      className={`inline-flex w-fit max-w-full items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold leading-tight truncate ${className}`}
      style={{
        backgroundColor: dark ? t.darkPanel : t.lightPanel,
        color: dark ? t.darkIcon : t.lightIcon,
        border: `1px solid ${dark ? t.darkBorder : t.lightBorder}`,
      }}
    >
      {children}
    </span>
  )
}
