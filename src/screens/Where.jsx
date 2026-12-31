import { useEffect, useRef, useState } from 'react'
import { distance, farthest, placeName, quote } from '../data/delivery'
import { naira } from '../data/prices'
import { createMap, describePlace, findRoute, fromGps, isWater, shop } from '../map/map'
import PlaceSearch from '../components/PlaceSearch'
import back from '../assets/back.svg'
import pin from '../assets/pin.webp'
import shopPicture from '../assets/shop.webp'
import './Delivery.css'

// Works out if we can go there, and what to say about it
function check(spot) {
  if (isWater(spot)) return { title: 'That’s the lagoon', note: 'Move the pin to dry land.' }

  const route = findRoute(spot)
  if (!route || route.metres > farthest) {
    return {
      title: 'That’s too far for us',
      note: `We go up to ${farthest / 1000} km, so your coffee stays hot. You can still pick it up.`,
    }
  }

  const place = { ...spot, ...describePlace(spot), metres: route.metres }
  const { fee, minutes } = quote(route.metres)
  return {
    title: placeName(place),
    note: `${place.area}, ${distance(route.metres)} from us. About ${minutes} min.`,
    place,
    path: route.path,
    fee,
  }
}

// Delivery or pick up? They can choose this before they pick a drink.
export default function Where({ way: wayBefore, before, onBack, onChoose }) {
  const canvas = useRef(null)
  const map = useRef(null)
  const [way, setWay] = useState(wayBefore)
  // Start where they had it sent last time, or near the shop
  const [spot, setSpot] = useState(
    before ? { x: before.x, y: before.y, name: before.name } : { x: shop.x + 190, y: shop.y - 150 },
  )
  const [start] = useState(way === 'delivery' ? spot : shop)
  const [isMoving, setIsMoving] = useState(false)
  const [message, setMessage] = useState('')

  const isDelivery = way === 'delivery'
  const { title, note, place, path, fee } = check(spot)

  useEffect(() => {
    const newMap = createMap(canvas.current, {
      onTouch: () => {
        setIsMoving(true)
        setMessage('')
      },
      onSettle: (newSpot) => {
        setSpot(newSpot)
        setIsMoving(false)
      },
    })
    newMap.look(start, 1.2, 0)
    map.current = newMap
    return () => newMap.stop()
  }, [start])

  // Draw the way there, from the shop to the pin
  useEffect(() => {
    map.current.show({ route: isDelivery ? (findRoute(spot)?.path ?? null) : null })
  }, [isDelivery, spot])

  function goTo(newSpot) {
    setSpot(newSpot)
    setMessage('')
    map.current.look(newSpot, 1.6)
  }

  // Delivery looks at the pin. Pick up looks at the shop.
  function changeWay(newWay) {
    setWay(newWay)
    setMessage('')
    map.current.look(newWay === 'delivery' ? spot : shop, 1.2)
  }

  function findMe() {
    setMessage('Looking for you')
    navigator.geolocation?.getCurrentPosition(
      ({ coords }) => {
        const found = fromGps(coords.latitude, coords.longitude)
        if (found) {
          goTo(found)
        } else {
          changeWay('pickup')
          setMessage('You’re too far for us to deliver, but you can still pick up in Yaba.')
        }
      },
      () => setMessage('Your phone didn’t share your location. Search or move the map instead.'),
      { enableHighAccuracy: true, timeout: 8000 },
    )
  }

  return (
    <main className="delivery">
      <div className="map">
        <canvas ref={canvas} />
        {isDelivery && <img className={isMoving ? 'pin lifted' : 'pin'} src={pin} alt="" />}

        <div className="map-top">
          <button className="round-button" onClick={onBack}>
            <img src={back} alt="Back" />
          </button>
          {isDelivery && <PlaceSearch onPick={goTo} onFindMe={findMe} />}
        </div>

        {message && (
          <p className="map-message" role="status">
            {message}
          </p>
        )}
        <a
          className="credit"
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
        >
          © OpenStreetMap
        </a>
      </div>

      <div className="sheet">
        <div className="ways">
          <button aria-pressed={isDelivery} onClick={() => changeWay('delivery')}>
            Delivery
          </button>
          <button aria-pressed={!isDelivery} onClick={() => changeWay('pickup')}>
            Pick up
          </button>
        </div>

        {isDelivery ? (
          <>
            <div className={isMoving ? 'spot waiting' : 'spot'}>
              <h1>{title}</h1>
              <p className="quiet">{note}</p>
            </div>
            <button
              className="main-button row"
              onClick={() => onChoose('delivery', place)}
              disabled={!path || isMoving}
            >
              <span>Deliver here</span>
              {path && <span>{naira(fee)}</span>}
            </button>
          </>
        ) : (
          <>
            <div className="shop-line">
              <img src={shopPicture} alt="" />
              <div>
                <h1>Swirly, Yaba</h1>
                <p className="quiet">Commercial Avenue. Picking up is free.</p>
              </div>
            </div>
            <button className="main-button" onClick={() => onChoose('pickup')}>
              Pick up here
            </button>
          </>
        )}
      </div>
    </main>
  )
}