import { useState } from 'react'
import { hasText, isSafe } from '../data/allergens'
import { placeName, quote } from '../data/delivery'
import { menu } from '../data/menu'
import { listIngredients, safeUsual } from '../data/options'
import { pastries } from '../data/pastries'
import { backdrop } from '../data/pictures'
import { bagTotal, drinkPrice, naira } from '../data/prices'
import Choice from '../components/Choice'
import DrinkPhoto from '../components/DrinkPhoto'
import OrderStrip from '../components/OrderStrip'
import Quantity from '../components/Quantity'
import logo from '../assets/logo.svg'
import bagIcon from '../assets/bag.svg'
import './Home.css'

// "To Birrel Avenue, 12 min". The place gets cut short if it's too long, but the time never is.
function WhereButton({ where, onClick }) {
  let text = 'Delivery or pick up?'
  let time = ''
  if (where?.way === 'pickup') text = 'Pick up in Yaba'
  if (where?.way === 'delivery') {
    text = `To ${placeName(where.place)}`
    time = `, ${quote(where.place.metres).minutes} min`
  }

  return (
    <button className={where ? 'where' : 'where asking'} onClick={onClick}>
      <span>{text}</span>
      {time}
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M4 6l4 4 4-4" />
      </svg>
    </button>
  )
}

// A recipe can cost a little more or less once it's made safe for someone
function startingPrice(drink, avoid) {
  return drink.kind === 'recipe' ? drinkPrice(drink, safeUsual(drink, avoid)) : drink.price
}

function DrinkGrid({ drinks, avoid, onOpenDrink }) {
  return (
    <div className="menu">
      {drinks.map((drink) => (
        <button key={drink.name} className="card" onClick={() => onOpenDrink(drink)}>
          <DrinkPhoto drink={drink} choices={safeUsual(drink, avoid)} style={backdrop(drink)} />
          <span className="card-name">{drink.name}</span>
          <span className="card-note">
            {drink.kind === 'recipe' ? listIngredients(drink, safeUsual(drink, avoid)) : drink.note}
          </span>
          <strong>{naira(startingPrice(drink, avoid))}</strong>
        </button>
      ))}
    </div>
  )
}

function PastryCard({ pastry, avoid, count, onChange }) {
  const safe = isSafe(pastry.name, avoid)

  return (
    <div className={safe ? 'pastry-card' : 'pastry-card blocked'}>
      <div className="tile" style={backdrop(pastry)}>
        <img src={pastry.image} alt="" />
        {!safe && <span className="has">{hasText(pastry.name)}</span>}
        {safe && count > 0 && <Quantity value={count} onChange={onChange} />}
        {safe && !count && (
          <button
            className="add-pastry"
            onClick={() => onChange(1)}
            aria-label={`Add ${pastry.name}`}
          >
            +
          </button>
        )}
      </div>
      <span className="card-name">{pastry.name}</span>
      <strong>{naira(pastry.price)}</strong>
    </div>
  )
}

export default function Home({
  bag,
  avoid,
  pastryCount,
  changePastry,
  orders,
  onOpenOrder,
  where,
  onOpenWhere,
  onOpenDrink,
  onOpenBag,
  onEditAllergies,
  onGift,
}) {
  const [filter, setFilter] = useState('All')

  const favourite = menu[0]
  const { total, count } = bagTotal(bag, pastryCount)
  const drinks = menu.filter((drink) => filter === 'All' || drink.type === filter)
  const recipes = drinks.filter((drink) => drink.kind === 'recipe')
  const plain = drinks.filter((drink) => drink.kind === 'plain')

  const canHavePastry = pastries.some((pastry) => isSafe(pastry.name, avoid))

  // The ones they can have come first
  const shelf = [
    ...pastries.filter((pastry) => isSafe(pastry.name, avoid)),
    ...pastries.filter((pastry) => !isSafe(pastry.name, avoid)),
  ].map((pastry) => (
    <PastryCard
      key={pastry.name}
      pastry={pastry}
      avoid={avoid}
      count={pastryCount[pastry.name]}
      onChange={(amount) => changePastry(pastry.name, amount)}
    />
  ))

  return (
    <main className="home">
      <header className="row">
        <img src={logo} alt="" width="38" />
        <div className="brand">
          <h1>Swirly</h1>
          <WhereButton where={where} onClick={onOpenWhere} />
        </div>
        <button className="round-button" onClick={onOpenBag}>
          <img src={bagIcon} alt="Your bag" />
        </button>
      </header>
      
      {orders.map((order) => (
        <OrderStrip key={order.number} order={order} onOpen={() => onOpenOrder(order)} />
      ))}
      <button className="avoiding row" onClick={onEditAllergies}>
        <span>
          {avoid.length > 0 ? `Avoiding ${avoid.join(', ').toLowerCase()}` : 'Any allergies?'}
        </span>
        <strong>{avoid.length > 0 ? 'Change' : 'Add'}</strong>
      </button>

      {/* One row you can swipe, so the drinks start higher up */}
      <div className="offers">
        <button className="offer favourite" onClick={() => onOpenDrink(favourite)}>
          <strong>{favourite.name}</strong>
          {naira(startingPrice(favourite, avoid))}
          <span className="make-mine">Make mine</span>
          <img className="banner-cup" src={favourite.image} alt="" />
        </button>

        {canHavePastry && (
          <div className="offer deal">
            <img className="banner-cup" src={menu[2].image} alt="" />
            <img className="offer-pastry" src={pastries[0].image} alt="" />
            <p>
              <strong>20% off</strong>
              your favourite brew when you get a pastry
            </p>
          </div>
        )}

        <button className="offer gift-banner" onClick={onGift}>
          <img className="banner-cup" src={menu[3].image} alt="" />
          <span>
            <strong>Gift someone</strong>a drink with their name on it
          </span>
        </button>
      </div>

      {/* Stays at the top while the menu scrolls under it */}
      <div className="filter">
        <Choice options={['All', 'Hot', 'Iced', 'Pastries']} value={filter} onChange={setFilter} />
      </div>

      {filter === 'Pastries' && <div className="pastry-grid">{shelf}</div>}

      {recipes.length > 0 && (
        <>
          <div className="section">
            <h3>Swirly recipes</h3>
            <p className="quiet">Our own. Change or remove anything you like.</p>
          </div>
          <DrinkGrid drinks={recipes} avoid={avoid} onOpenDrink={onOpenDrink} />
        </>
      )}

      {filter === 'All' && (
        <>
          <div className="section">
            <h3>Pastries</h3>
            <p className="quiet">
              {canHavePastry
                ? 'Get one and a brew is 20% off.'
                : 'Sorry, they all have something you’re avoiding.'}
            </p>
          </div>
          <div className="shelf">{shelf}</div>
        </>
      )}

      {plain.length > 0 && (
        <>
          <div className="section">
            <h3>Make your own</h3>
            <p className="quiet">Start with an empty glass and pick everything yourself.</p>
          </div>
          <DrinkGrid drinks={plain} avoid={avoid} onOpenDrink={onOpenDrink} />
        </>
      )}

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