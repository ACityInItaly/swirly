import { pastries } from '../data/pastries'
import { bagTotal, drinkPrice, naira } from '../data/prices'
import BagItem from '../components/BagItem'
import back from '../assets/back.svg'
import './Bag.css'

function describe({ size, milk, strength }) {
  return `${size}, ${milk === 'None' ? 'no' : milk} milk, ${strength}`
}

export default function Bag({ bag, pastryCount, changeDrink, changePastry, onBack, onOrder }) {
  const { total, discount, count } = bagTotal(bag, pastryCount)
  const chosenPastries = pastries.filter((pastry) => pastryCount[pastry.name] > 0)
  const swirl = pastries[0]

  return (
    <main className="bag">
      <header>
        <button className="round-button" onClick={onBack}>
          <img src={back} alt="Back to menu" />
        </button>
        <h1>Your bag</h1>
      </header>

      {count === 0 && <p className="quiet">Nothing in here yet. Pick something from the menu.</p>}

      {bag.map((item) => (
        <BagItem
          key={item.id}
          product={item.drink}
          note={describe(item.choices)}
          price={drinkPrice(item.drink, item.choices)}
          quantity={item.quantity}
          onChange={(amount) => changeDrink(item.id, amount)}
        />
      ))}

      {chosenPastries.map((pastry) => (
        <BagItem
          key={pastry.name}
          product={pastry}
          price={pastry.price}
          quantity={pastryCount[pastry.name]}
          onChange={(amount) => changePastry(pastry.name, amount)}
        />
      ))}

      <button className="add-more" onClick={onBack}>
        + Add more drinks or pastries
      </button>

      {bag.length > 0 && chosenPastries.length === 0 && (
        <div className="pastry">
          <img src={swirl.image} alt="" />
          <div>
            <strong>{swirl.name}</strong>
            <p>{naira(swirl.price)}, 20% off a brew</p>
          </div>
          <button onClick={() => changePastry(swirl.name, 1)}>Add</button>
        </div>
      )}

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
        <button className="main-button" onClick={onOrder} disabled={count === 0}>
          Place order
        </button>
      </div>
    </main>
  )
}