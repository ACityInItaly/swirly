import { hasText, isSafe } from '../data/allergens'
import './Choice.css'

export default function Choice({ title, options, value, avoid, disabled, onChange }) {
  // value is one name, or a list when they can pick a few
  function isPicked(option) {
    if (!Array.isArray(value)) return option === value
    return option === 'None' ? value.length === 0 : value.includes(option)
  }

  return (
    <div>
      {title && <h3 className="choice-title">{title}</h3>}
      <div className="choice">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            className={isPicked(option) ? 'pill picked' : 'pill'}
            aria-pressed={isPicked(option)}
            disabled={disabled || (avoid && !isSafe(option, avoid))}
            onClick={() => onChange(option)}
          >
            {option}
            {avoid && hasText(option) && <small>{hasText(option)}</small>}
          </button>
        ))}
      </div>
    </div>
  )
}