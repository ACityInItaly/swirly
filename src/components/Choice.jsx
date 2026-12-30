import { hasText, isSafe } from '../data/allergens'
import './Choice.css'

export default function Choice({ title, options, value, avoid, disabled, onChange }) {
  return (
    <div>
      {title && <h3 className="choice-title">{title}</h3>}
      <div className="choice">
        {options.map((option) => (
          <button
            key={option}
            className={option === value ? 'pill picked' : 'pill'}
            aria-pressed={option === value}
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