import { useState } from 'react'
import { allergens } from '../data/allergens'
import { pastries } from '../data/pastries'
import back from '../assets/back.svg'
import './Allergies.css'

export default function Allergies({ before, onBack, onDone }) {
  // Always starts empty. What they picked before is offered back, not forced on them.
  const [picked, setPicked] = useState([])
  const list = picked.join(', ').toLowerCase()

  function toggle(allergen) {
    if (picked.includes(allergen)) setPicked(picked.filter((item) => item !== allergen))
    else setPicked([...picked, allergen])
  }

  return (
    <main className="allergies">
      <button className="round-button" onClick={onBack}>
        <img src={back} alt="Back" />
      </button>

      <div className="allergies-picture">
        {[4, 0, 5].map((index) => (
          <img key={index} src={pastries[index].image} alt="" />
        ))}
      </div>

      <div className="allergies-panel">
        <h1>Any allergies?</h1>
        <p className="quiet">
          {list
            ? `We'll grey out anything with ${list}.`
            : "We'll grey out the drinks and pastries you can't have."}
        </p>

        {before.length > 0 && (
          <div className="last-time row">
            <span>
              Last time you picked <strong>{before.join(', ').toLowerCase()}</strong>
            </span>
            <button onClick={() => setPicked(before)}>Use again</button>
          </div>
        )}

        <div className="allergens">
          {allergens.map((allergen) => (
            <button
              key={allergen}
              className={picked.includes(allergen) ? 'pill picked' : 'pill'}
              aria-pressed={picked.includes(allergen)}
              onClick={() => toggle(allergen)}
            >
              {allergen}
            </button>
          ))}
        </div>

        <p className="quiet careful">
          Our kitchen handles all of these, so please tell the barista too.
        </p>

        <button className="main-button" onClick={() => onDone(picked)}>
          {picked.length > 0 ? 'Show me what I can have' : 'No allergies'}
        </button>
      </div>
    </main>
  )
}