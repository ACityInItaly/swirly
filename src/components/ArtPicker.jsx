import { useState } from 'react'
import { shapes } from '../pour/art'
import DrawPad from './DrawPad'
import Foam from './Foam'
import './ArtPicker.css'

// A little squiggle for the "Draw it" button
const squiggle = [
  {
    w: 0.08,
    path: [
      [-0.6, -0.1],
      [-0.3, 0.35],
      [-0.05, -0.3],
      [0.25, 0.35],
      [0.55, -0.1],
    ],
  },
]

export default function ArtPicker({ value = 'Swirl', onChange }) {
  const [isDrawing, setIsDrawing] = useState(false)
  const isOwn = Array.isArray(value)

  return (
    <div>
      <h3 className="choice-title">Art on top</h3>
      <div className="art">
        <button className={isOwn ? 'design chosen' : 'design'} onClick={() => setIsDrawing(true)}>
          <Foam lines={isOwn ? value : squiggle} />
          {isOwn ? 'Yours' : 'Draw it'}
        </button>
        {Object.keys(shapes).map((name) => (
          <button
            key={name}
            className={name === value ? 'design chosen' : 'design'}
            aria-pressed={name === value}
            onClick={() => onChange(name)}
          >
            <Foam lines={shapes[name]} />
            {name}
          </button>
        ))}
      </div>

      {isDrawing && (
        <DrawPad
          start={isOwn ? value : []}
          onClose={() => setIsDrawing(false)}
          onDone={(lines) => {
            setIsDrawing(false)
            onChange(lines)
          }}
        />
      )}
    </div>
  )
}