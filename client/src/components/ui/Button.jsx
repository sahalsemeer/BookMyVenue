const variantClasses = {
  primary: 'button--primary',
  secondary: 'button--secondary',
  outline: 'button--outline',
  danger: 'button--danger',
  ghost: 'button--ghost',
}

function Button({
  children,
  className = '',
  disabled = false,
  size = 'medium',
  type = 'button',
  variant = 'primary',
  ...buttonProps
}) {
  const variantClass = variantClasses[variant] || variantClasses.primary
  const classes = ['button', 'ui-button', variantClass, `ui-button--${size}`, className]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      {...buttonProps}
      className={classes}
      disabled={disabled}
      type={type}
    >
      {children}
    </button>
  )
}

export default Button
