import { useEffect, useRef, useState } from 'react'
import { bigPlaces, clock, distance, farthest, handovers, pickupAt, pickupTimes, quote } from '../data/delivery'
import { naira } from '../data/prices'
import { createMap, describePlace, findRoute, fromGps, isWater, shop } from '../map/map'
import PlaceSearch from '../components/PlaceSearch'
import Choice from '../components/Choice'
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
      note: `We go up to ${farthest / 1000} km, so your coffee stays hot.`,
    }
  }

  const { street, area, landmark } = describePlace(spot)
  const { fee, minutes } = quote(route.metres)
  return {
    title: spot.name ?? landmark ?? street ?? area,
    big: bigPlaces[spot.name ?? landmark],
    note: `${area}, ${distance(route.metres)} from us. About ${minutes} min.`,
    route,
    fee,
  }
}

export default function Delivery({
  way,
  setWay,
  before,
  timeBefore,
  total,
  giftFor,
  onBack,
  onNext,
}) {
  const canvas = useRef(null)
  const map = useRef(null)
  // Start where they had it sent last time, or near the shop
  const [spot, setSpot] = useState(before ?? { x: shop.x + 190, y: shop.y - 150 })
  const [start] = useState(way === 'delivery' ? spot : shop)
  const [isMoving, setIsMoving] = useState(false)
  const [message, setMessage] = useState('')
  const [step, setStep] = useState('where')
  const [details, setDetails] = useState(
    before ?? { house: '', phone: '', nearby: '', handover: handovers[0] },
  )
  const [pickup, setPickup] = useState(() => timeBefore ?? pickupAt(pickupTimes[0]))

  const isDelivery = way === 'delivery'
  const { title, note, route, fee, big } = check(spot)
  const isPhone = details.phone.replace(/\D/g, '').length >= 10

  useEffect(() => {
    const newMap = createMap(canvas.current, {
      onTouch: () => {
        setIsMoving(true)
        setMessage('')
      },
      onSettle: (place) => {
        setSpot(place)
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

  function goTo(place) {
    setSpot(place)
    setDetails({ ...details, house: '', nearby: '' })
    setMessage('')
    map.current.look(place, 1.6)
  }

  // Delivery looks at the pin. Pick up looks at the shop.
  function changeWay(newWay) {
    setWay(newWay)
    setMessage('')
    map.current.look(newWay === 'delivery' ? spot : shop, 1.2)
  }

  function changeStep(newStep) {
    setStep(newStep)
    setMessage('')
    map.current.look(spot, newStep === 'details' ? 1.8 : 1.2)
    window.scrollTo(0, 0)
  }

  function findMe() {
    setMessage('Looking for you')
    navigator.geolocation?.getCurrentPosition(
      ({ coords }) => {
        const place = fromGps(coords.latitude, coords.longitude)
        if (place) goTo(place)
        else setMessage('You’re outside our area. You can still pick a place on the map.')
      },
      () => setMessage('Your phone didn’t share your location. Search or move the map instead.'),
      { enableHighAccuracy: true, timeout: 8000 },
    )
  }

  function change(name, value) {
    setDetails({ ...details, [name]: value })
  }

  function finish() {
    const { x, y, name } = spot
    if (isDelivery) onNext({ ...details, x, y, name, ...describePlace(spot), metres: route.metres })
    else onNext(null, pickup)
  }

  return (
    <main className={`delivery ${step}`}>
      <div className="map">
        <canvas ref={canvas} />
        {isDelivery && <img className={isMoving ? 'pin lifted' : 'pin'} src={pin} alt="" />}

        <div className="map-top">
          <button
            className="round-button"
            onClick={() => (step === 'details' ? changeStep('where') : onBack())}
          >
            <img src={back} alt="Back" />
          </button>
          {isDelivery && step === 'where' && <PlaceSearch onPick={goTo} onFindMe={findMe} />}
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

      {step === 'where' ? (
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
                onClick={() => changeStep('details')}
                disabled={!route || isMoving}
              >
                <span>Deliver here</span>
                {route && <span>{naira(fee)}</span>}
              </button>
            </>
          ) : (
            <>
              <div className="shop-line">
                <img src={shopPicture} alt="" />
                <div>
                  <h1>Swirly, Yaba</h1>
                  <p className="quiet">
                    Commercial Avenue. Free, and ready at {clock(0, pickup.at)}.
                  </p>
                </div>
              </div>
              <Choice
                options={pickupTimes.map((time) => time.name)}
                value={pickup.name}
                onChange={(name) =>
                  setPickup(pickupAt(pickupTimes.find((time) => time.name === name)))
                }
              />
              <button className="main-button row" onClick={finish}>
                <span>Go to payment</span>
                <span>{naira(total)}</span>
              </button>
            </>
          )}
        </div>
      ) : (
        <form
          className="sheet"
          onSubmit={(event) => {
            event.preventDefault()
            finish()
          }}
        >
          <div className="spot">
            <h1>{title}</h1>
            <p className="quiet">
              {note} Delivery is {naira(fee)}.
            </p>
          </div>

          {giftFor && (
            <p className="gift-tip">
              Sending it to {giftFor}? Use their address and phone number, so it’s a surprise.
            </p>
          )}

          <label>
            {big ? big[0] : 'House number or building'}
            <input
              value={details.house}
              onChange={(event) => change('house', event.target.value)}
              placeholder={big ? big[1] : ''}
              maxLength={40}
              required={!big}
            />
          </label>
          <label>
            <span>
              Note for the rider <small>You can skip this</small>
            </span>
            <input
              value={details.nearby}
              onChange={(event) => change('nearby', event.target.value)}
              placeholder="Opposite the blue gate"
              maxLength={60}
            />
          </label>
          <label>
            Phone number
            <input
              value={details.phone}
              onChange={(event) => change('phone', event.target.value)}
              type="tel"
              autoComplete="tel"
              placeholder="0803 000 0000"
              maxLength={18}
              required
            />
          </label>
          <Choice
            title="When the rider gets there"
            options={handovers}
            value={details.handover}
            onChange={(option) => change('handover', option)}
          />

          <button className="main-button row" disabled={(!big && !details.house.trim()) || !isPhone}>
            <span>Go to payment</span>
            <span>{naira(total + fee)}</span>
          </button>
        </form>
      )}
    </main>
  )
}