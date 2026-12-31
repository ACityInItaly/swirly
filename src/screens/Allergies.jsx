import { useState } from 'react'
import { allergens } from '../data/allergens'
import { pastries } from '../data/pastries'
import back from '../assets/back.svg'
import './Allergies.css'

// "dairy", "dairy and nuts", "dairy, nuts and eggs"
function listOf(names) {
  const words = names.map((name) => name.toLowerCase())
  if (words.length < 2) return words.join('')
  return `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`
}

export default function Allergies({ before, onBack, onDone }) {
  // Starts with what they told us before, so adding one can never drop another
  const [picked, setPicked] = useState(before)
  const removed = before.filter((allergen) => !picked.includes(allergen))

  function toggle(allergen) {
    setPicked(allergens.filter((name) => (name === allergen) !== picked.includes(name)))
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
        <h1>{before.length > 0 ? 'Your allergies' : 'Any allergies?'}</h1>
        <p className="quiet">
          {before.length > 0
            ? 'Tap to add one, or tap again to take it off.'
            : 'We’ll make your drinks without them, and grey out the pastries you can’t have.'}
        </p>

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

        {/* Taking one off is the risky part, so say it out loud */}
        {removed.length > 0 && (
          <p className="removed" role="status">
            You took {listOf(removed)} off, so we’ll stop avoiding it.
          </p>
        )}

        <p className="quiet careful">
          Our kitchen handles all of these, so please tell the barista too.
        </p>

        <button className="main-button" onClick={() => onDone(picked)}>
          {picked.length > 0 ? `Avoid ${listOf(picked)}` : 'None of these'}
        </button>
        {picked.length > 1 && (
          <button className="clear" onClick={() => setPicked([])}>
            Clear them all
          </button>
        )}
      </div>
    </main>
  )
}