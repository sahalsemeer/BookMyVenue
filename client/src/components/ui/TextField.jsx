import { useId } from 'react'

function TextField({
  error,
  helperText,
  id,
  label,
  className = '',
  ...inputProps
}) {
  const generatedId = useId()
  const inputId = id || generatedId
  const message = (typeof error === 'string' && error) || helperText
  const messageId = message ? `${inputId}-message` : undefined
  const inputClasses = ['ui-text-field__input', error && 'ui-text-field__input--error']
    .filter(Boolean)
    .join(' ')

  return (
    <div className={['ui-text-field', className].filter(Boolean).join(' ')}>
      <label className="ui-text-field__label" htmlFor={inputId}>{label}</label>
      <input
        {...inputProps}
        id={inputId}
        className={inputClasses}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={messageId}
      />
      {message && (
        <p
          id={messageId}
          className={`ui-text-field__message${error ? ' ui-text-field__message--error' : ''}`}
        >
          {message}
        </p>
      )}
    </div>
  )
}

export default TextField
