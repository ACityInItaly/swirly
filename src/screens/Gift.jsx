import { useState } from 'react'
import { allergens, hasText, isSafe } from '../data/allergens'
import { menu } from '../data/menu'
import { pastries } from '../data/pastries'
import { backdrop } from '../data/pictures'
import { naira } from '../data/prices'
import back from '../assets/back.svg'
import './Gift.css'

const ideas = ['Happy birthday', 'Thank you', 'Just because', 'I love you', 'Good luck']

export default function Gift({ onBack, onNext }) {
  const [to, setTo] = useState('')
  const [from, setFrom] = useState('')
  const [note, setNote] = useState('')
  const [avoid, setAvoid] = useState([])
  const [drink, setDrink] = useState(null)
  const [pastry, setPastry] = useState(null)

  const isReady = to.trim() && from.trim() && drink && pastry
  const them = to.trim() || 'they'

  function toggleAllergen(allergen) {
    const updated = avoid.includes(allergen)
      ? avoid.filter((item) => item !== allergen)
      : [...avoid, allergen]
    setAvoid(updated)

    // If the pastry they had isn't safe anymore, they need to pick again
    if (pastry && !isSafe(pastry.name, updated)) setPastry(null)
  }

  function next() {
    const gift = { to: to.trim(), from: from.trim(), note: note.trim(), avoid, pastry: pastry.name }
    onNext(gift, drink)
  }

  return (
    <main className="gift">
      <header>
        <button className="round-button" onClick={onBack}>
          <img src={back} alt="Back to menu" />
        </button>
        <h1>Gift someone</h1>
      </header>

      <label>
        Who is it for?
        <input value={to} onChange={(event) => setTo(event.target.value)} maxLength={14} />
      </label>
      <label>
        Who is it from?
        <input value={from} onChange={(event) => setFrom(event.target.value)} maxLength={14} />
      </label>

      <label>
        Say something nice
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={120}
          rows={2}
        />
      </label>
      <div className="choice">
        {ideas.map((idea) => (
          <button
            key={idea}
            className={idea === note ? 'pill picked' : 'pill'}
            onClick={() => setNote(idea)}
          >
            {idea}
          </button>
        ))}
      </div>

      <h2>Anything {them} can’t have?</h2>
      <div className="choice">
        {allergens.map((allergen) => (
          <button
            key={allergen}
            className={avoid.includes(allergen) ? 'pill picked' : 'pill'}
            aria-pressed={avoid.includes(allergen)}
            onClick={() => toggleAllergen(allergen)}
          >
            {allergen}
          </button>
        ))}
      </div>

      <h2>Pick a drink</h2>
      <div className="shelf">
        {menu.map((item) => (
          <button
            key={item.name}
            className={item === drink ? 'gift-pick chosen-pick' : 'gift-pick'}
            aria-pressed={item === drink}
            onClick={() => setDrink(item)}
          >
            <img src={item.image} alt="" style={backdrop(item)} />
            <span>{item.name}</span>
            <strong>{naira(item.price)}</strong>
          </button>
        ))}
      </div>

      <h2>Pick a pastry</h2>
      <div className="shelf">
        {pastries.map((item) => (
          <button
            key={item.name}
            className={item === pastry ? 'gift-pick chosen-pick' : 'gift-pick'}
            aria-pressed={item === pastry}
            disabled={!isSafe(item.name, avoid)}
            onClick={() => setPastry(item)}
          >
            <img className="gift-pastry" src={item.image} alt="" style={backdrop(item)} />
            <span>{item.name}</span>
            <strong>{isSafe(item.name, avoid) ? naira(item.price) : hasText(item.name)}</strong>
          </button>
        ))}
      </div>

      <div className="bottom-bar">
        <button className="main-button" onClick={next} disabled={!isReady}>
          {isReady ? 'Next, make the drink' : 'Fill in the names and pick two things'}
        </button>
      </div>
    </main>
  )
}