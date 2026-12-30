import { useEffect, useState } from 'react'
import inside from '../assets/box/inside.webp'
import front from '../assets/box/front.webp'
import sticker from '../assets/box/sticker.webp'
import './Packing.css'

const titles = {
  filling: 'Boxing up your pastries',
  closing: 'Closing the lid',
  sealing: 'Sticker on',
}

export default function Packing({ pieces, number, total, onDone }) {
  const [step, setStep] = useState('filling')

  useEffect(() => {
    // Each pastry gets half a second to drop in before the lid closes
    const full = 900 + pieces.length * 500

    const timers = [
      setTimeout(() => setStep('closing'), full),
      setTimeout(() => setStep('sealing'), full + 1000),
      setTimeout(onDone, full + 2900),
    ]

    return () => timers.forEach(clearTimeout)
  }, [pieces, onDone])

  return (
    <main className="packing">
      <button className="skip" onClick={onDone}>
        Skip
      </button>
      {total > 1 && (
        <p className="making-name">
          Box {number} of {total}
        </p>
      )}

      <div className={`box ${step}`}>
        <div className="lid" />
        <img className="layer" src={inside} alt="" />
        {pieces.map((pastry, index) => (
          <div
            key={index}
            className={`slot of-${pieces.length} spot-${index + 1}`}
            style={{ animationDelay: `${0.5 + index * 0.5}s` }}
          >
            <img src={pastry.image} alt="" />
          </div>
        ))}
        <img className="layer front" src={front} alt="" />
        <img className="layer seal" src={sticker} alt="" />
      </div>

      <h1>{titles[step]}</h1>
    </main>
  )
}