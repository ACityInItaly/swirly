import { useEffect, useRef, useState } from 'react'
import { createCup } from '../pour/pour'
import { drinkPrice, naira } from '../data/prices'
import Choice from '../components/Choice'
import Quantity from '../components/Quantity'
import back from '../assets/back.svg'
import './Customise.css'

// In the order a barista makes it, so the coffee goes in first
const groups = [
  { title: 'Size', name: 'size', options: ['Small', 'Medium', 'Large'] },
  { title: 'Strength', name: 'strength', options: ['Light', 'Regular', 'Strong'] },
  { title: 'Milk', name: 'milk', options: ['Whole', 'Oat', 'Almond', 'None'] },
  { title: 'Syrup', name: 'syrup', options: ['None', 'Vanilla', 'Caramel', 'Chocolate'] },
  { title: 'On top', name: 'topping', options: ['Cinnamon', 'Cocoa', 'None'] },
]

export default function Customise({ drink, onBack, onAdd }) {
  // Only the size is picked at first, so the glass starts empty
  const [choices, setChoices] = useState({ size: drink.usual.size })
  const [quantity, setQuantity] = useState(1)
  const canvas = useRef(null)
  const cup = useRef(null)

  // Anything not picked yet counts as the usual
  const order = { ...drink.usual, ...choices }
  const isDone = groups.every((group) => choices[group.name])

  useEffect(() => {
    cup.current = createCup(canvas.current, { drink, choices: { size: drink.usual.size } })
    return () => cup.current.stop()
  }, [drink])

  function update(updated) {
    setChoices(updated)
    cup.current.change(updated)
  }

  function choose(name, option) {
    const updated = { ...choices }

    // If they skipped a step above this one, make that step the usual way
    for (const group of groups) {
      if (group.name === name) break
      if (!updated[group.name]) updated[group.name] = drink.usual[group.name]
    }

    updated[name] = option
    update(updated)
  }

  return (
    <main className="customise" style={{ background: drink.color }}>
      <div className="picture">
        <button className="round-button" onClick={onBack}>
          <img src={back} alt="Back to menu" />
        </button>
        <canvas ref={canvas} />
      </div>

      <div className="panel">
        <h1>{drink.name}</h1>
        <p className="quiet">{drink.note}</p>

        {groups.map((group) => (
          <Choice
            key={group.name}
            title={group.title}
            options={group.options}
            value={choices[group.name]}
            onChange={(option) => choose(group.name, option)}
          />
        ))}
      </div>

      <div className="bottom-bar how-many">
        {isDone ? (
          <>
            <Quantity
              value={quantity}
              onChange={(amount) => setQuantity(Math.max(1, quantity + amount))}
            />
            <button className="main-button row" onClick={() => onAdd(order, quantity)}>
              <span>Add to bag</span>
              <span>{naira(drinkPrice(drink, order) * quantity)}</span>
            </button>
          </>
        ) : (
          <button className="main-button row" onClick={() => update(order)}>
            <span>Make it the usual way</span>
            <span>{naira(drinkPrice(drink, order))}</span>
          </button>
        )}
      </div>
    </main>
  )
}