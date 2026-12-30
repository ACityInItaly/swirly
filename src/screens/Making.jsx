import { useEffect, useRef, useState } from 'react'
import { createCup } from '../pour/pour'
import { cups } from '../data/cups'
import './Making.css'

// Turns one order into a list of steps, in the order a barista does them
function getSteps({ drink, choices }) {
  const { strength, milk, syrup, topping } = choices
  const iced = drink.type === 'Iced'
  const steps = []

  const addSyrup = { add: syrup, title: `Pouring in the ${syrup.toLowerCase()}` }

  if (iced && syrup !== 'None') steps.push(addSyrup)
  if (iced) steps.push({ add: 'Ice', title: 'In goes the ice' })
  if (strength !== 'None') {
    steps.push({ add: drink.base, title: `Pouring the ${drink.base.toLowerCase()}` })
  }

  if (milk !== 'None') {
    steps.push({ add: milk, title: 'Swirling in the milk' })
  } else if (drink.base !== 'Cold brew') {
    steps.push({ add: 'Water', title: 'Topping up with water' })
  }

  if (!iced && syrup !== 'None') steps.push(addSyrup)
  if (topping !== 'None') {
    const isPowder = topping === 'Cinnamon' || topping === 'Cocoa'
    const start = isPowder ? 'A dusting of' : 'Adding'
    steps.push({ add: topping, title: `${start} ${topping.toLowerCase()}` })
  }
  steps.push({ add: 'Lid', title: 'Lid on, sticker on' })
  return steps
}

export default function Making({ item, number, total, onDone }) {
  const canvas = useRef(null)
  const [steps] = useState(() => getSteps(item))
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const cup = createCup(canvas.current, { ...item, empty: true })
    let open = true

    async function makeDrink() {
      for (const [index, step] of steps.entries()) {
        if (!open) return
        setCurrent(index)
        if (step.add === 'Lid') await cup.finish(cups[item.drink.name].lid)
        else await cup.add(step.add)
      }
      if (open) onDone()
    }

    makeDrink()

    // When the screen closes, stop everything
    return () => {
      open = false
      cup.stop()
    }
  }, [item, steps, onDone])

  return (
    <main className="making" style={{ background: item.drink.color }}>
      <canvas ref={canvas} />
      <p className="making-name">
        <strong>
          {item.quantity > 1 && `${item.quantity} `}
          {item.drink.name}
        </strong>
        {total > 1 && `Drink ${number} of ${total}`}
      </p>
      <button className="skip" onClick={onDone}>
        Skip
      </button>

      <div className="making-text">
        <h1>{steps[current].title}</h1>
        <div className="dots">
          {steps.map((step, index) => (
            <span key={step.add} className={index <= current ? 'dot done' : 'dot'} />
          ))}
        </div>
      </div>
    </main>
  )
}