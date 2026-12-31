import { useEffect, useRef, useState } from 'react'
import { createCup } from '../pour/pour'
import { labelOf } from '../data/options'
import { getSteps } from '../data/steps'
import StepIcon from '../components/StepIcon'
import './Making.css'

export default function Making({ item, number, total, onDone, onSkipAll }) {
  const canvas = useRef(null)
  const cup = useRef(null)
  const [steps] = useState(() => getSteps(item))
  const [current, setCurrent] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const { title, note, color } = steps[current]

  useEffect(() => {
    const newCup = createCup(canvas.current, { ...item, label: labelOf(item), empty: true })
    cup.current = newCup
    let open = true

    async function makeDrink() {
      for (const [index, { add }] of steps.entries()) {
        if (!open) return
        setCurrent(index)
        if (add === 'Cup') await newCup.wait(1.6)
        else if (add === 'Lid') await newCup.finish(item.drink.lid)
        else await newCup.add(add)
      }
      if (open) onDone()
    }

    makeDrink()

    // When the screen closes, stop everything
    return () => {
      open = false
      newCup.stop()
    }
  }, [item, steps, onDone])

  // The strip behind the phone's clock changes colour with the step
  useEffect(() => {
    document.body.style.setProperty('--edge', color)
  }, [color])

  function togglePause() {
    if (isPaused) cup.current.play()
    else cup.current.pause()
    setIsPaused(!isPaused)
  }

  return (
    <main className={isPaused ? 'making paused' : 'making'} style={{ backgroundColor: color }}>
      <canvas ref={canvas} />

      <header>
        <p>
          <strong>
            {item.quantity > 1 && `${item.quantity} `}
            {item.drink.name}
          </strong>
          {total > 1 && `Drink ${number} of ${total}`}
        </p>
        <button
          className="pause"
          onClick={togglePause}
          aria-label={isPaused ? 'Carry on' : 'Pause'}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={isPaused ? 'M8 5l11 7-11 7z' : 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z'} />
          </svg>
        </button>
        <button className="skip" onClick={onDone}>
          Skip
        </button>
       {onSkipAll && (
          <button className="skip" onClick={onSkipAll}>
            Skip all
          </button>
        )}
      </header>

      <div className="making-text">
        <h1>{title}</h1>
        <p>{note}</p>
        <ol className="steps">
          {steps.map((step, index) => (
            <li
              key={step.add}
              className={index < current ? 'done' : ''}
              aria-current={index === current ? 'step' : undefined}
            >
              <StepIcon name={step.icon} />
            </li>
          ))}
        </ol>
      </div>
    </main>
  )
}