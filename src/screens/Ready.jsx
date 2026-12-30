import { cups } from '../data/cups'
import './Ready.css'

export default function Ready({ drink, orderNumber, onDone }) {
  return (
    <main className="ready">
      <img src={cups[drink.name].image} alt={drink.name} />

      <div className="ready-panel">
        <h1>{drink.type === 'Hot' ? 'Hot off the bar' : 'Iced and ready'}</h1>
        <p className="quiet">Your order is waiting at Swirly, Yaba.</p>

        <div className="number row">
          <span>Show this number at the counter</span>
          <strong>{orderNumber}</strong>
        </div>

        <button className="main-button" onClick={onDone}>
          Back to menu
        </button>
      </div>
    </main>
  )
}