const variants = ['neutral', 'brand', 'success', 'warning', 'danger']

function Badge({ children, className = '', variant = 'neutral', ...badgeProps }) {
  const badgeVariant = variants.includes(variant) ? variant : 'neutral'
  const classes = ['ui-badge', `ui-badge--${badgeVariant}`, className]
    .filter(Boolean)
    .join(' ')

  return <span {...badgeProps} className={classes}>{children}</span>
}

export default Badge
