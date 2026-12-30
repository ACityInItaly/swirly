import { bagTotal, drinkPrice, naira, pastryPrice } from '../data/prices'
import back from '../assets/back.svg'
import pastry from '../assets/cinnamon-swirl.webp'
import './Bag.css'

export default function Bag({ bag, setBag, hasPastry, setHasPastry, onBack, onOrder }) {
  const { total, discount } = bagTotal(bag, hasPastry)

  function changeQuantity(id, amount) {
    const updated = bag.map((item) =>
      item.id === id ? { ...item, quantity: item.quantity + amount } : item,
    )
    setBag(updated.filter((item) => item.quantity > 0))
  }

  return (
    <main className="bag">
      <header>
        <button className="round-button" onClick={onBack}>
          <img src={back} alt="Back to menu" />
        </button>
        <h1>Your bag</h1>
      </header>

      {bag.length === 0 && <p className="quiet">No drinks in here yet. Pick one from the menu.</p>}

      {bag.map((item) => (
        <div key={item.id} className="bag-item">
          <img src={item.drink.image} alt="" style={{ background: item.drink.color }} />
          <div>
            <h2>{item.drink.name}</h2>
            <p className="quiet">
              {item.choices.size}, {item.choices.milk === 'None' ? 'no' : item.choices.milk} milk, {item.choices.strength}
            </p>
            <div className="row">
              <span className="quantity">
                <button onClick={() => changeQuantity(item.id, -1)} aria-label="One less">
                  −
                </button>
                {item.quantity}
                <button onClick={() => changeQuantity(item.id, 1)} aria-label="One more">
                  +
                </button>
              </span>
              <strong>{naira(drinkPrice(item.drink, item.choices) * item.quantity)}</strong>
            </div>
          </div>
        </div>
      ))}

      <div className="pastry">
        <img src={pastry} alt="" />
        <div>
          <strong>Cinnamon swirl</strong>
          <p>{naira(pastryPrice)}, 20% off a brew</p>
        </div>
        <button onClick={() => setHasPastry(!hasPastry)}>{hasPastry ? 'Remove' : 'Add'}</button>
      </div>

      <div className="bottom-bar">
        {discount > 0 && (
          <p className="discount row">
            <span>Pastry deal, 20% off one brew</span>
            <span>−{naira(discount)}</span>
          </p>
        )}
        <p className="total row">
          <span>Total, pay at the counter</span>
          <strong>{naira(total)}</strong>
        </p>
        <button className="main-button" onClick={onOrder} disabled={bag.length === 0}>
          Place order
        </button>
      </div>
    </main>
  )
}