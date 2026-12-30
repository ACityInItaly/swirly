import { useEffect, useRef, useState } from 'react'
import { createCup } from '../pour/pour'
import { drinkPrice, naira } from '../data/prices'
import Choice from '../components/Choice'
import Quantity from '../components/Quantity'
import back from '../assets/back.svg'
import './Customise.css'

const groups = [
  { title: 'Size', name: 'size', options: ['Small', 'Medium', 'Large'] },
  { title: 'Milk', name: 'milk', options: ['Whole', 'Oat', 'Almond', 'None'] },
  { title: 'Strength', name: 'strength', options: ['Light', 'Regular', 'Strong'] },
  { title: 'On top', name: 'topping', options: ['Cinnamon', 'Cocoa', 'None'] },
  { title: 'Syrup', name: 'syrup', options: ['None', 'Vanilla', 'Caramel', 'Chocolate'] },
]

export default function Customise({ drink, onBack, onAdd }) {
  const [choices, setChoices] = useState(drink.usual)
  const [quantity, setQuantity] = useState(1)
  const canvas = useRef(null)
  const cup = useRef(null)

  useEffect(() => {
    cup.current = createCup(canvas.current, { drink, choices: drink.usual })
    return () => cup.current.stop()
  }, [drink])

  function choose(name, option) {
    const updated = { ...choices, [name]: option }
    setChoices(updated)
    cup.current.change(updated)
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
        <Quantity
          value={quantity}
          onChange={(amount) => setQuantity(Math.max(1, quantity + amount))}
        />
        <button className="main-button row" onClick={() => onAdd(choices, quantity)}>
          <span>Add to bag</span>
          <span>{naira(drinkPrice(drink, choices) * quantity)}</span>
        </button>
      </div>
    </main>
  )
}