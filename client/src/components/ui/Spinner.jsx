const sizes = ['small', 'medium', 'large']

function Spinner({ label = 'Loading', size = 'medium', className = '' }) {
  const spinnerSize = sizes.includes(size) ? size : 'medium'
  const classes = ['ui-spinner', `ui-spinner--${spinnerSize}`, className]
    .filter(Boolean)
    .join(' ')

  return (
    <span className={classes} role="status" aria-label={label}>
      <span className="ui-spinner__circle" aria-hidden="true" />
    </span>
  )
}

export default Spinner
