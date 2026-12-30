import './Quantity.css'

export default function Quantity({ value, onChange }) {
  return (
    <span className="quantity">
      <button onClick={() => onChange(-1)} aria-label="One less">
        −
      </button>
      {value}
      <button onClick={() => onChange(1)} aria-label="One more">
        +
      </button>
    </span>
  )
}