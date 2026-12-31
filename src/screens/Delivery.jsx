import { useEffect, useRef } from 'react'
import {
  bigPlaces,
  clock,
  distance,
  handovers,
  pickupAt,
  pickupTimes,
  placeName,
  quote,
} from '../data/delivery'
import { naira } from '../data/prices'
import { createMap, findRoute, shop } from '../map/map'
import Choice from '../components/Choice'
import back from '../assets/back.svg'
import pin from '../assets/pin.webp'
import shopPicture from '../assets/shop.webp'
import './Delivery.css'

// The last bit before they pay. They've already said where, so this only asks for the details.
// If they're picking it up, there is no place.
export default function Delivery({
  place,
  changePlace,
  pickup,
  setPickup,
  total,
  giftFor,
  onChange,
  onBack,
  onNext,
}) {
  const canvas = useRef(null)
  const x = place?.x ?? shop.x
  const y = place?.y ?? shop.y
  const isDelivery = place !== null

  useEffect(() => {
    const map = createMap(canvas.current)
    map.show({ route: isDelivery ? findRoute({ x, y }).path : null })
    map.look({ x, y }, 1.2, 0)
    map.look({ x, y }, 1.8)
    return () => map.stop()
  }, [x, y, isDelivery])

  const change = (
    <button className="change" type="button" onClick={onChange}>
      Change
    </button>
  )

  return (
    <main className={isDelivery ? 'delivery details' : 'delivery'}>
      <div className="map">
        <canvas ref={canvas} />
        {isDelivery && <img className="pin" src={pin} alt="" />}
        <div className="map-top">
          <button className="round-button" onClick={onBack}>
            <img src={back} alt="Back" />
          </button>
        </div>
        <a
          className="credit"
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
        >
          © OpenStreetMap
        </a>
      </div>

      {isDelivery ? (
        <Address
          place={place}
          changePlace={changePlace}
          total={total}
          giftFor={giftFor}
          change={change}
          onNext={onNext}
        />
      ) : (
        <div className="sheet">
          <div className="shop-line">
            <img src={shopPicture} alt="" />
            <div>
              <h1>Swirly, Yaba</h1>
              <p className="quiet">Ready at {clock(0, pickup.at)}.</p>
            </div>
            {change}
          </div>
          <Choice
            title="When are you coming?"
            options={pickupTimes.map((time) => time.name)}
            value={pickup.name}
            onChange={(name) => setPickup(pickupAt(pickupTimes.find((time) => time.name === name)))}
          />
          <button className="main-button row" onClick={onNext}>
            <span>Go to payment</span>
            <span>{naira(total)}</span>
          </button>
        </div>
      )}
    </main>
  )
}

function Address({ place, changePlace, total, giftFor, change, onNext }) {
  const { house, nearby, phone, handover, metres } = place
  const { fee, minutes } = quote(metres)
  const big = bigPlaces[place.name ?? place.landmark]
  const isPhone = phone.replace(/\D/g, '').length >= 10

  return (
    <form
      className="sheet"
      onSubmit={(event) => {
        event.preventDefault()
        onNext()
      }}
    >
      <div className="row">
        <div>
          <h1>{placeName(place)}</h1>
          <p className="quiet">
            {distance(metres)} from us, about {minutes} min. Delivery is {naira(fee)}.
          </p>
        </div>
        {change}
      </div>

      {giftFor && (
        <p className="gift-tip">
          Sending it to {giftFor}? Use their address and phone number, so it’s a surprise.
        </p>
      )}

      <label>
        {big ? big[0] : 'House number or building'}
        <input
          value={house}
          onChange={(event) => changePlace('house', event.target.value)}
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
          value={nearby}
          onChange={(event) => changePlace('nearby', event.target.value)}
          placeholder="Opposite the blue gate"
          maxLength={60}
        />
      </label>
      <label>
        Phone number
        <input
          value={phone}
          onChange={(event) => changePlace('phone', event.target.value)}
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
        value={handover}
        onChange={(option) => changePlace('handover', option)}
      />

      <button className="main-button row" disabled={(!big && !house.trim()) || !isPhone}>
        <span>Go to payment</span>
        <span>{naira(total + fee)}</span>
      </button>
    </form>
  )
}