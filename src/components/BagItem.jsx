import { naira } from '../data/prices'
import DrinkPhoto from './DrinkPhoto'
import Quantity from './Quantity'
import './BagItem.css'

// One line in the bag. It works for a drink or a pastry.
export default function BagItem({
  product,
  drink,
  choices,
  note,
  warning,
  price,
  quantity,
  onChange,
}) {
  const style = { background: product.color }

  return (
    <div className="bag-item">
      {drink ? (
        <DrinkPhoto drink={drink} choices={choices} style={style} />
      ) : (
        <img src={product.image} alt="" style={style} />
      )}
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