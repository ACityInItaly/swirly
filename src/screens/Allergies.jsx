import { useState } from 'react'
import { allergens } from '../data/allergens'
import { pastries } from '../data/pastries'
import './Allergies.css'

export default function Allergies({ avoid, onDone }) {
  const [picked, setPicked] = useState(avoid)

  function toggle(allergen) {
    if (picked.includes(allergen)) setPicked(picked.filter((item) => item !== allergen))
    else setPicked([...picked, allergen])
  }

  return (
    <main className="allergies">
      <div className="allergies-picture">
        {[4, 0, 5].map((index) => (
          <img key={index} src={pastries[index].image} alt="" />
        ))}
      </div>

      <div className="allergies-panel">
        <h1>Do you have any allergies?</h1>
        <p className="quiet">We'll grey out the drinks and pastries you can't have.</p>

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