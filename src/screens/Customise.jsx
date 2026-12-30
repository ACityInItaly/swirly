import { useState } from 'react'
import { drinkPrice, naira } from '../data/prices'
import Choice from '../components/Choice'
import back from '../assets/back.svg'
import './Customise.css'

const groups = [
  { title: 'Size', name: 'size', options: ['Small', 'Medium', 'Large'] },
  { title: 'Milk', name: 'milk', options: ['Whole', 'Oat', 'Almond', 'None'] },
  { title: 'Strength', name: 'strength', options: ['Light', 'Regular', 'Strong'] },
  { title: 'On top', name: 'topping', options: ['Cinnamon', 'Cocoa', 'None'] },
  { title: 'Syrup', name: 'syrup', options: ['None', 'Vanilla', 'Caramel', 'Chocolate'] },
]

const pictureSize = { Small: 0.86, Medium: 1, Large: 1.12 }

export default function Customise({ drink, onBack, onAdd }) {
  const [choices, setChoices] = useState(drink.usual)

  return (
    <main className="customise" style={{ background: drink.color }}>
      <div className="picture">
        <button className="round-button" onClick={onBack}>
          <img src={back} alt="Back to menu" />
        </button>
        <img className="drink" src={drink.image} alt="" style={{ scale: pictureSize[choices.size] }} />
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
            onChange={(option) => setChoices({ ...choices, [group.name]: option })}
          />
        ))}
      </div>

      <div className="bottom-bar">
        <button className="main-button row" onClick={() => onAdd(choices)}>
          <span>Add to bag</span>
          <span>{naira(drinkPrice(drink, choices))}</span>
        </button>
      </div>
    </main>
  )
}