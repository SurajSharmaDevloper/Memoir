import { Link } from 'react-router-dom'
import './Button.css'

/**
 * Single unified Button component for the entire Memoir React app.
 * Variants: 'amber' (primary yellow), 'outline' (secondary white outlined),
 *           'blue', 'indigo', 'sage', 'coral', 'neutral', 'ghost'
 * Sizes:    'icon', 'xs', 'sm', 'md', 'lg'
 */
export default function Button({
  children,
  variant = 'amber',
  size = 'md',
  type = 'button',
  disabled = false,
  loading = false,
  loadingText,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  to,
  href,
  target,
  rel,
  download,
  onClick,
  ...props
}) {
  const classes = [
    'memoir-btn',
    `memoir-btn--${variant}`,
    `memoir-btn--${size}`,
    fullWidth ? 'memoir-btn--full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const content = (
    <>
      {loading && <span className="memoir-btn__spinner" aria-hidden="true" />}
      {!loading && leftIcon && <span className="inline-flex shrink-0 items-center">{leftIcon}</span>}
      {loading && loadingText ? (
        <span>{loadingText}</span>
      ) : (
        children != null && <span>{children}</span>
      )}
      {!loading && rightIcon && <span className="inline-flex shrink-0 items-center">{rightIcon}</span>}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes} onClick={onClick} {...props}>
        {content}
      </Link>
    )
  }

  if (href) {
    return (
      <a href={href} target={target} rel={rel} download={download} className={classes} onClick={onClick} {...props}>
        {content}
      </a>
    )
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {content}
    </button>
  )
}
