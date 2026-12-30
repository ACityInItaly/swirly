import { useState } from 'react'
import { menu } from '../data/menu'
import { naira } from '../data/prices'
import Choice from '../components/Choice'
import logo from '../assets/logo.svg'
import bagIcon from '../assets/bag.svg'
import pastry from '../assets/cinnamon-swirl.webp'
import './Home.css'

export default function Home({ onOpenDrink, onOpenBag }) {
  const [filter, setFilter] = useState('All')

  const favourite = menu[0]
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
        <img src={pastry} alt="" />
        <p>20% off your favourite brew when you get a pastry today</p>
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
    </main>
  )
}