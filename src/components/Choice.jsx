import './Choice.css'

export default function Choice({ title, options, value, onChange }) {
  return (
    <div>
      {title && <h3 className="choice-title">{title}</h3>}
      <div className="choice">
        {options.map((option) => (
          <button
            key={option}
            className={option === value ? 'pill picked' : 'pill'}
            aria-pressed={option === value}
            onClick={() => onChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}