import { useEffect, useState } from 'react'
import { takePicture } from '../pour/pour'
import { clock } from '../data/delivery'
import { labelOf } from '../data/options'
import { pastries } from '../data/pastries'
import { naira } from '../data/prices'
import { rider } from '../data/rider'
import GiftCard from '../components/GiftCard'
import box from '../assets/box/closed.webp'
import bean from '../assets/bean.webp'
import './Ready.css'

export default function Ready({ bag, pastryCount, boxes, order, onHome, onDone }) {
  // A photo of each drink, exactly the way it was ordered
  const [photos, setPhotos] = useState({})
  const [beans, setBeans] = useState(0)
  const [now, setNow] = useState(() => Date.now())
  const chosenPastries = pastries.filter((pastry) => pastryCount[pastry.name] > 0)

  useEffect(() => {
    let open = true

    // One at a time, so the phone never has to draw two cups at once
    async function takePhotos() {
      for (const item of bag) {
        const photo = await takePicture({ ...item, label: labelOf(item) })
        if (!open) return
        setPhotos((before) => ({ ...before, [item.id]: photo }))
      }
    }

    takePhotos()
    return () => {
      open = false
    }
  }, [bag])

  // Look at the clock now and then, so it knows when the time has come
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 5000)
    return () => clearInterval(timer)
  }, [])

  // One line of text for the whole order: "2 Latte & Love, 1 Meat pie"
  const items = [
    ...bag.map((item) => `${item.quantity} ${item.drink.name}`),
    ...chosenPastries.map((pastry) => `${pastryCount[pastry.name]} ${pastry.name}`),
  ].join(', ')

  // One drink and a box fit next to each other. With more drinks, the box goes in front.
  const isOneRow = bag.length <= 1

  const isDelivered = Boolean(order.place)
  const isWaiting = now < order.readyAt // they picked a later time

  let title = 'Your order is ready'
  if (bag.length === 1) title = bag[0].drink.type === 'Hot' ? 'Hot off the bar' : 'Iced and ready'
  if (isWaiting) title = `Ready at ${clock(0, order.readyAt)}`

  if (isDelivered) title = 'Enjoy it'

  return (
    <main className="ready">
      <div className={isOneRow ? 'tray one-row' : 'tray'}>
        {bag.length > 0 && (
          <div className="tray-cups" style={{ '--across': Math.min(bag.length, 3) }}>
            {bag.map((item) => (
              <div key={item.id}>
                {photos[item.id] && <img src={photos[item.id]} alt={labelOf(item)} />}
              </div>
            ))}
          </div>
        )}

        {/* The pastries are inside, with the lid closed and the sticker on */}
        {boxes.length > 0 && (
          <div className="tray-boxes">
            {boxes.map((pieces, index) => (
              <img
                key={index}
                src={box}
                alt={`Box with ${pieces.map((pastry) => pastry.name).join(', ')}`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="ready-panel">
        <h1>{title}</h1>
        <p>{items}</p>
        {isDelivered ? (
          <>
            <p className="quiet">
              {beans > 0 ? `Thanks, we’ll tell ${rider.name}.` : 'How was the delivery?'}
            </p>
            <div className="beans">
              {[1, 2, 3, 4, 5].map((count) => (
                <button
                  key={count}
                  className={count <= beans ? 'given' : ''}
                  onClick={() => setBeans(count)}
                  aria-label={`${count} out of 5 beans`}
                >
                  <img src={bean} alt="" />
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <p className="quiet">
              {isWaiting ? 'Pick it up at Swirly, Yaba.' : 'Waiting for you at Swirly, Yaba.'}
              {order.method === 'Cash' ? ` ${naira(order.total)} to pay.` : ' It’s all paid for.'}
            </p>
            {bag.map((item) => item.gift && <GiftCard key={item.id} item={item} order={order} />)}
            <div className="number row">
              <span>Show this number at the counter</span>
              <strong>{order.number}</strong>
            </div>
          </>
        )}

        {/* Until they have it, the order stays on the menu so they can find it again */}
        {isDelivered || isWaiting ? (
          <button className="main-button" onClick={isDelivered ? onDone : onHome}>
            Back to menu
          </button>
        ) : (
          <>
            <button className="main-button" onClick={onDone}>
              I’ve picked it up
            </button>
            <button className="to-menu" onClick={onHome}>
              Back to menu
            </button>
          </>
        )}
      </div>
    </main>
  )
}