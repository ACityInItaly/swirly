import { useState } from 'react'
import { menu } from '../data/menu'
import { pastries } from '../data/pastries'
import { bagTotal, naira } from '../data/prices'
import Choice from '../components/Choice'
import Quantity from '../components/Quantity'
import logo from '../assets/logo.svg'
import bagIcon from '../assets/bag.svg'
import './Home.css'

export default function Home({ bag, pastryCount, changePastry, onOpenDrink, onOpenBag }) {

  const [filter, setFilter] = useState('All')
  const favourite = menu[0]
  const { total, count } = bagTotal(bag, pastryCount)
  const drinks = menu.slice(1).filter((drink) => filter === 'All' || drink.type === filter)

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

      <button className="favourite" onClick={() => onOpenDrink(favourite)}>
        <span className="big-name">{favourite.name}</span>
        <strong>{naira(favourite.price)}</strong>
        <span className="make-mine">Make mine</span>
        <img src={favourite.image} alt="" />
      </button>

      <div className="offer">
        <img src={pastries[0].image} alt="" />
        <p>20% off your favourite brew when you get a pastry today</p>
      </div>

      <h2>Pastries</h2>
      <div className="shelf">
        {pastries.map((pastry) => (
          <div key={pastry.name} className="pastry-card">
            <div className="tile" style={{ background: pastry.color }}>
              <img src={pastry.image} alt="" />
              {pastryCount[pastry.name] > 0 ? (
                <Quantity
                  value={pastryCount[pastry.name]}
                  onChange={(amount) => changePastry(pastry.name, amount)}
                />
              ) : (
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

      <div className="menu">
        {drinks.map((drink) => (
          <button key={drink.name} className="card" onClick={() => onOpenDrink(drink)}>
            <img src={drink.image} alt="" style={{ background: drink.color }} />
            <span className="card-name">{drink.name}</span>
            <span className="card-note">{drink.note}</span>
            <strong>{naira(drink.price)}</strong>
          </button>
        ))}
      </div>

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