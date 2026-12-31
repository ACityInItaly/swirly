import { allergens, hasText, isSafe } from '../data/allergens'
import { menu } from '../data/menu'
import { safeUsual } from '../data/options'
import { pastries } from '../data/pastries'
import { backdrop } from '../data/pictures'
import { naira } from '../data/prices'
import DrinkPhoto from '../components/DrinkPhoto'
import back from '../assets/back.svg'
import './Gift.css'

const ideas = ['Happy birthday', 'Thank you', 'Just because', 'I love you', 'Good luck']

// What they've typed so far is kept in App, so it's still here when they come back
export default function Gift({ draft, setDraft, onBack, onNext }) {
  const { to, from, note, avoid, drink, pastry } = draft

  // With some allergies there's no pastry left to pick, so the gift is just the drink
  const canHavePastry = pastries.some((item) => isSafe(item.name, avoid))
  const isReady = to.trim() && from.trim() && drink && (pastry || !canHavePastry)
  const them = to.trim() || 'they'

  function change(name, value) {
    setDraft({ ...draft, [name]: value })
  }

  function toggleAllergen(allergen) {
    const updated = avoid.includes(allergen)
      ? avoid.filter((item) => item !== allergen)
      : [...avoid, allergen]

    // If the pastry they had isn't safe anymore, they need to pick again
    const isStillSafe = pastry && isSafe(pastry.name, updated)
    setDraft({ ...draft, avoid: updated, pastry: isStillSafe ? pastry : null })
  }

  function next() {
    const gift = {
      to: to.trim(),
      from: from.trim(),
      note: note.trim(),
      avoid,
      pastry: pastry?.name ?? null,
    }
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
        <input value={to} onChange={(event) => change('to', event.target.value)} maxLength={14} />
      </label>
      <label>
        Who is it from?
        <input
          value={from}
          onChange={(event) => change('from', event.target.value)}
          maxLength={14}
        />
      </label>

      <label>
        Say something nice
        <textarea
          value={note}
          onChange={(event) => change('note', event.target.value)}
          maxLength={120}
          rows={2}
        />
      </label>
      <div className="choice">
        {ideas.map((idea) => (
          <button
            key={idea}
            className={idea === note ? 'pill picked' : 'pill'}
            onClick={() => change('note', idea)}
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
            onClick={() => change('drink', item)}
          >
            <DrinkPhoto drink={item} choices={safeUsual(item, avoid)} style={backdrop(item)} />
            <span>{item.name}</span>
            <strong>{naira(item.price)}</strong>
          </button>
        ))}
      </div>

      <h2>Pick a pastry</h2>
      {!canHavePastry && (
        <p className="quiet">
          Our pastries all have something {them} can’t have, so this gift is just the drink.
        </p>
      )}
      <div className="shelf">
        {pastries.map((item) => (
          <button
            key={item.name}
            className={item === pastry ? 'gift-pick chosen-pick' : 'gift-pick'}
            aria-pressed={item === pastry}
            disabled={!isSafe(item.name, avoid)}
            onClick={() => change('pastry', item)}
          >
            <img className="gift-pastry" src={item.image} alt="" style={backdrop(item)} />
            <span>{item.name}</span>
            <strong>{isSafe(item.name, avoid) ? naira(item.price) : hasText(item.name)}</strong>
          </button>
        ))}
      </div>

      <div className="bottom-bar">
        <button className="main-button" onClick={next} disabled={!isReady}>
          {isReady
            ? 'Next, make the drink'
            : `Fill in the names and pick ${canHavePastry ? 'two things' : 'a drink'}`}
        </button>
      </div>
    </main>
  )
}