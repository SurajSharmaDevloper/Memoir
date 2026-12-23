import memoirLightLogo from '@/assets/images/Memoir_Light_logo.png'
import memoirDarkLogo from '@/assets/images/Memoir_dark_logo.png'
import { useAppTheme } from '@/hooks/useAppTheme'

export default function Logo({ className = '', size = 'md' }) {
  const { dark } = useAppTheme()
  const maxWidth = size === 'sm' ? '130px' : size === 'lg' ? '188px' : '156px'
  const maxHeight = size === 'sm' ? '30px' : size === 'lg' ? '56px' : '46px'

  return (
    <img
      src={dark ? memoirDarkLogo : memoirLightLogo}
      alt="Memoir"
      className={`block w-auto object-contain object-left bg-transparent ${className}`}
      style={{ maxWidth, maxHeight }}
    />
  )
}
