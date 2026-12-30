import { naira } from '../data/prices'
import Quantity from './Quantity'
import './BagItem.css'

// One line in the bag. It works for a drink or a pastry.
export default function BagItem({ product, note, warning, price, quantity, onChange }) {
  return (
    <div className="bag-item">
      <img src={product.image} alt="" style={{ background: product.color }} />
      <div>
        <h2>{product.name}</h2>
        {note && <p className="quiet">{note}</p>}
        {warning && <p className="warning">{warning}</p>}
        <div className="row">
          <Quantity value={quantity} onChange={onChange} />
          <strong>{naira(price * quantity)}</strong>
        </div>
      </div>
    </div>
  )
}