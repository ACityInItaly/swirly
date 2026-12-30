import { useState } from 'react'
import Foam from './Foam'

// Where the finger is on the cup, from -1 to 1 each way
function findPoint(event) {
  const box = event.currentTarget.getBoundingClientRect()
  const x = ((event.clientX - box.left) / box.width) * 2 - 1
  const y = 1 - ((event.clientY - box.top) / box.height) * 2

  // If they go over the edge, stop at the edge
  const over = Math.max(1, Math.hypot(x, y) / 0.9)
  return [Number((x / over).toFixed(2)), Number((y / over).toFixed(2))]
}

export default function DrawPad({ start, onClose, onDone }) {
  const [lines, setLines] = useState(start)

  function startLine(event) {
    event.currentTarget.setPointerCapture(event.pointerId)
    const point = findPoint(event)
    setLines([...lines, { w: 0.06, path: [point, point] }])
  }

  function addPoint(event) {
    if (event.buttons === 0) return
    const [x, y] = findPoint(event)

    setLines((before) => {
      const line = before.at(-1)
      const [lastX, lastY] = line.path.at(-1)
      if (Math.hypot(x - lastX, y - lastY) < 0.04) return before
      return [...before.slice(0, -1), { ...line, path: [...line.path, [x, y]] }]
    })
  }

  return (
    <div className="draw-pad">
      <h2>Draw on your drink</h2>
      <p className="quiet">Use your finger. We'll pour it in milk.</p>

      <div className="pad" onPointerDown={startLine} onPointerMove={addPoint}>
        <Foam lines={lines} />
      </div>

      <div className="pad-buttons">
        <button onClick={() => setLines(lines.slice(0, -1))} disabled={lines.length === 0}>
          Undo
        </button>
        <button onClick={() => setLines([])} disabled={lines.length === 0}>
          Clear
        </button>
        <button onClick={onClose}>Cancel</button>
      </div>
      <button className="main-button" onClick={() => onDone(lines)} disabled={lines.length === 0}>
        Pour it on
      </button>
    </div>
  )
}