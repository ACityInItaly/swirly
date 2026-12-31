import { useEffect, useState } from 'react'
import { clock } from '../data/delivery'
import { minutesLeft, ridden, rider } from '../data/rider'
import './OrderStrip.css'

// "Order 24, ready at 1:49 am"
function describe(order, now) {
  const name = `Order ${order.number}`
  if (order.place) {
    if (ridden(order, now) === 1) return `${name}, ${rider.name} is outside`
    return `${name}, ${minutesLeft(order, now)} min away`
  }
  return now < order.readyAt ? `${name}, ready at ${clock(0, order.readyAt)}` : `${name} is ready`
}

// An order they've paid for and don't have yet. Tap it to see the number, or the map.
export default function OrderStrip({ order, onOpen }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 2000)
    return () => clearInterval(timer)
  }, [])

  return (
    <button className="order-strip row" onClick={onOpen}>
      <span>{describe(order, now)}</span>
      <strong>See it</strong>
    </button>
  )
}