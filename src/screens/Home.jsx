import { useState } from 'react'
import { hasText, isSafe } from '../data/allergens'
import { menu } from '../data/menu'
import { listIngredients, safeUsual } from '../data/options'
import { pastries } from '../data/pastries'
import { bagTotal, drinkPrice, naira } from '../data/prices'
import Choice from '../components/Choice'
import Quantity from '../components/Quantity'
import logo from '../assets/logo.svg'
import bagIcon from '../assets/bag.svg'
import './Home.css'

// A recipe can cost a little more or less once it's made safe for someone
function startingPrice(drink, avoid) {
  return drink.kind === 'recipe' ? drinkPrice(drink, safeUsual(drink, avoid)) : drink.price
}

function DrinkGrid({ drinks, avoid, onOpenDrink }) {
  return (
    <div className="menu">
      {drinks.map((drink) => (
        <button key={drink.name} className="card" onClick={() => onOpenDrink(drink)}>
          <img src={drink.image} alt="" style={{ background: drink.color }} />
          <span className="card-name">{drink.name}</span>
          <span className="card-note">
            {drink.kind === 'recipe'
              ? listIngredients(drink, safeUsual(drink, avoid))
              : drink.note}
          </span>
          <strong>{naira(startingPrice(drink, avoid))}</strong>
        </button>
      ))}
    </div>
  )
}

export default function Home({
  bag,
  avoid,
  pastryCount,
  changePastry,
  onOpenDrink,
  onOpenBag,
  onEditAllergies,
}) {
  const [filter, setFilter] = useState('All')

  const favourite = menu[0]
  const { total, count } = bagTotal(bag, pastryCount)
  const drinks = menu.filter((drink) => filter === 'All' || drink.type === filter)
  const recipes = drinks.filter((drink) => drink.kind === 'recipe')
  const plain = drinks.filter((drink) => drink.kind === 'plain')

  // The ones they can have come first
  const shelf = [
    ...pastries.filter((pastry) => isSafe(pastry.name, avoid)),
    ...pastries.filter((pastry) => !isSafe(pastry.name, avoid)),
  ]

  return (
    <main className="home">
      <header className="row">
        <img src={logo} alt="" width="38" />
        <div className="brand">
          <h1>Swirly</h1>
          <p className="quiet">Pick up in Yaba, about 6 min</p>
        </div>
        <button className="round-button" onClick={onOpenBag}>
          <img src={bagIcon} alt="Your bag" />
        </button>
      </header>

      <button className="avoiding row" onClick={onEditAllergies}>
        <span>{avoid.length > 0 ? `Avoiding ${avoid.join(', ').toLowerCase()}` : 'No allergies'}</span>
        <strong>Change</strong>
      </button>

      <button className="favourite" onClick={() => onOpenDrink(favourite)}>
        <span className="big-name">{favourite.name}</span>
        <strong>{naira(startingPrice(favourite, avoid))}</strong>
        <span className="make-mine">Make mine</span>
        <img src={favourite.image} alt="" />
      </button>

      <div className="offer">
        <img src={pastries[0].image} alt="" />
        <p>20% off your favourite brew when you get a pastry today</p>
      </div>

      <h2>Pastries</h2>
      <div className="shelf">
        {shelf.map((pastry) => (
          <div
            key={pastry.name}
            className={isSafe(pastry.name, avoid) ? 'pastry-card' : 'pastry-card blocked'}
          >
            <div className="tile" style={{ background: pastry.color }}>
              <img src={pastry.image} alt="" />
              {!isSafe(pastry.name, avoid) && <span className="has">{hasText(pastry.name)}</span>}
              {isSafe(pastry.name, avoid) && pastryCount[pastry.name] > 0 && (
                <Quantity
                  value={pastryCount[pastry.name]}
                  onChange={(amount) => changePastry(pastry.name, amount)}
                />
              )}
              {isSafe(pastry.name, avoid) && !pastryCount[pastry.name] && (
                <button
                  className="add-pastry"
                  onClick={() => changePastry(pastry.name, 1)}
                  aria-label={`Add ${pastry.name}`}
                >
                  +
                </button>
              )}
            </div>
            <span className="card-name">{pastry.name}</span>
            <strong>{naira(pastry.price)}</strong>
          </div>
        ))}
      </div>

      <div className="row">
        <h2>Menu</h2>
        <Choice options={['All', 'Hot', 'Iced']} value={filter} onChange={setFilter} />
      </div>

      <div className="section">
        <h3>Swirly recipes</h3>
        <p className="quiet">Ready-made. Change or remove anything you like.</p>
      </div>
      <DrinkGrid drinks={recipes} avoid={avoid} onOpenDrink={onOpenDrink} />

      <div className="section">
        <h3>Make your own</h3>
        <p className="quiet">Start with an empty glass and pick everything yourself.</p>
      </div>
      <DrinkGrid drinks={plain} avoid={avoid} onOpenDrink={onOpenDrink} />

      {count > 0 && (
        <div className="bottom-bar">
          <button className="main-button row" onClick={onOpenBag}>
            <span>View bag ({count})</span>
            <span>{naira(total)}</span>
          </button>
        </div>
      )}
    </main>
  )
}