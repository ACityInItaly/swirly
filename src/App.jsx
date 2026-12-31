import { useEffect, useState } from 'react'
import { menu } from './data/menu'
import { handovers, kitchen, pickupAt, pickupTimes, quote } from './data/delivery'
import { packBoxes } from './data/pastries'
import { bagTotal, countPastries } from './data/prices'
import { newCode, rightNow } from './data/rider'
import { load, save } from './data/saved'
import { useScreens } from './data/screens'
import Allergies from './screens/Allergies'
import Home from './screens/Home'
import Customise from './screens/Customise'
import Delivery from './screens/Delivery'
import Bag from './screens/Bag'
import Gift from './screens/Gift'
import Making from './screens/Making'
import OnTheWay from './screens/OnTheWay'
import Packing from './screens/Packing'
import Pay from './screens/Pay'
import Ready from './screens/Ready'
import Welcome from './screens/Welcome'
import Where from './screens/Where'

const emptyGift = { to: '', from: '', note: '', avoid: [], drink: null, pastry: null }

export default function App() {
  // What was here before the last refresh
  const [saved] = useState(load)

  const [screen, go] = useScreens(saved.hasAnswered ? 'home' : 'welcome')
  const [avoid, setAvoid] = useState(saved.avoid ?? [])
  const [hasAnswered, setHasAnswered] = useState(saved.hasAnswered ?? false)
  const [drink, setDrink] = useState(menu[0])
  const [gift, setGift] = useState(null)
  const [draft, setDraft] = useState(emptyGift) // a gift they're still filling in
  const [bag, setBag] = useState(saved.bag)
  const [pastryCount, setPastryCount] = useState(saved.pastryCount ?? {})
  const [making, setMaking] = useState(0)
  const [packing, setPacking] = useState(0)
  const [orderNumber, setOrderNumber] = useState(saved.orderNumber ?? 24)

  // Where it's going. The place is remembered, so they only type it once.
  const [way, setWay] = useState(saved.way ?? 'delivery')
  const [place, setPlace] = useState(saved.place ?? null)
  const [pickup, setPickup] = useState(null)
  const [cameFrom, setCameFrom] = useState('home') // the screen that opened the map
  const hasChosen = way === 'pickup' || place !== null

  // Everything they've paid for and don't have yet, and the one they're looking at now
  const [orders, setOrders] = useState(saved.orders)
  const [openNumber, setOpenNumber] = useState(null)
  const order = orders.find(({ number }) => number === openNumber)
  const everyPastry = order ? countPastries(order.bag, order.pastryCount) : {}
  const boxes = packBoxes(everyPastry)

  // The strip behind the phone's clock takes the colour of the screen under it
  let edge = 'var(--milk)'
  if (['welcome', 'allergies', 'ready'].includes(screen)) edge = 'var(--latte)'
  if (['customise', 'drawing'].includes(screen)) edge = drink.color
  if (screen === 'making') edge = order.bag[making].drink.color
  if (screen === 'packing') edge = '#cfd8f2'
  if (['where', 'delivery', 'onTheWay'].includes(screen)) edge = '#f4e9d3'

  useEffect(() => {
    document.body.style.setProperty('--edge', edge)
  }, [edge])

  // Save again every time one of these changes
  useEffect(() => {
    save({ avoid, hasAnswered, bag, pastryCount, orderNumber, way, place, orders })
  }, [avoid, hasAnswered, bag, pastryCount, orderNumber, way, place, orders])

  function saveAllergies(picked) {
    setAvoid(picked)
    setHasAnswered(true)
    go('home')
  }

  // A gift remembers who it's for. An ordinary drink has no gift.
  function openDrink(chosen, newGift = null) {
    setGift(newGift)
    setDrink(chosen)
    go('customise')
  }

  function changeDrink(id, amount) {
    const updated = bag.map((item) =>
      item.id === id ? { ...item, quantity: item.quantity + amount } : item,
    )
    setBag(updated.filter((item) => item.quantity > 0))
  }

  function changePastry(name, amount) {
    const count = pastryCount[name] ?? 0
    setPastryCount({ ...pastryCount, [name]: count + amount })
  }

  function addToBag(choices, quantity) {
    // The same drink made the same way goes on the same line. A gift always gets its own.
    const same = bag.find(
      (item) =>
        !gift &&
        !item.gift &&
        item.drink === drink &&
        JSON.stringify(item.choices) === JSON.stringify(choices),
    )

    if (same) changeDrink(same.id, quantity)
    else setBag([...bag, { id: Date.now(), drink, choices, quantity, gift }])
    if (gift) setDraft(emptyGift)
    go('bag')
  }

  function openWhere(from) {
    setCameFrom(from)
    go('where')
  }

  // If they chose at the start, there's only the last bit to confirm
  function openDelivery() {
    setPickup(pickupAt(pickup ?? pickupTimes[0]))
    go('delivery')
  }

  function choosePlace(newWay, spot) {
    setWay(newWay)
    if (spot) {
      // Somewhere new needs a new house number, but the phone number is still theirs
      const isSame = place?.x === spot.x && place?.y === spot.y
      const { house, nearby, phone = '', handover = handovers[0] } = place ?? {}
      const details = isSame ? { house, nearby } : { house: '', nearby: '' }
      setPlace({ ...details, phone, handover, ...spot })
    }
    if (cameFrom === 'home') go('home')
    else openDelivery()
  }

  // Drinks first, then pastry boxes, then the rider or the counter
  function placeOrder(method, total) {
    const isDelivery = way === 'delivery'
    const newOrder = {
      number: orderNumber,
      method,
      total,
      bag,
      pastryCount,
      place: isDelivery ? place : null,
      ride: isDelivery ? quote(place.metres).ride : null,
      code: newCode(),
      leftAt: rightNow(),
      // The time they picked, unless paying took so long that we need a bit more
      readyAt: isDelivery ? null : Math.max(pickup.at, rightNow() + kitchen * 60000),
    }

    // The order has its own copy now, so the bag can be empty for the next one
    setOrders([...orders, newOrder])
    setOpenNumber(orderNumber)
    setOrderNumber(orderNumber + 1)
    setBag([])
    setPastryCount({})
    setPickup(null)
    setMaking(0)
    setPacking(0)
    go(bag.length > 0 ? 'making' : 'packing')
  }

  function changeOrder(changes) {
    setOrders(orders.map((item) => (item === order ? { ...order, ...changes } : item)))
  }

  function openOrder(chosen) {
    setOpenNumber(chosen.number)
    go(chosen.place ? 'onTheWay' : 'ready')
  }

  // Everything is made. A delivery leaves now, and a pick up waits at the counter.
  function finishMaking() {
    if (order.place) changeOrder({ leftAt: rightNow() })
    go(order.place ? 'onTheWay' : 'ready')
  }

  function nextDrink() {
    if (making + 1 < order.bag.length) setMaking(making + 1)
    else if (boxes.length > 0) go('packing')
    else finishMaking()
  }

  function nextBox() {
    if (packing + 1 < boxes.length) setPacking(packing + 1)
    else finishMaking()
  }

  // They have it, so we can forget about it
  function finishOrder() {
    setOrders(orders.filter((item) => item !== order))
    go('home')
  }

  if (screen === 'welcome') {
    return <Welcome onStart={() => go('allergies')} />
  }

  if (screen === 'allergies') {
    return (
      <Allergies
        before={avoid}
        onBack={() => go(hasAnswered ? 'home' : 'welcome')}
        onDone={saveAllergies}
      />
    )
  }

  if (['customise', 'drawing'].includes(screen)) {
    return (
      <Customise
        drink={drink}
        avoid={gift ? gift.avoid : avoid}
        gift={gift}
        isDrawing={screen === 'drawing'}
        setIsDrawing={(isOpen) => go(isOpen ? 'drawing' : 'customise')}
        onBack={() => go(gift ? 'gift' : 'home')}
        onAdd={addToBag}
      />
    )
  }

  if (screen === 'gift') {
    return (
      <Gift
        draft={draft}
        setDraft={setDraft}
        onBack={() => go('home')}
        onNext={(newGift, chosen) => openDrink(chosen, newGift)}
      />
    )
  }

  if (screen === 'bag') {
    return (
      <Bag
        bag={bag}
        avoid={avoid}
        pastryCount={pastryCount}
        changeDrink={changeDrink}
        changePastry={changePastry}
        onBack={() => go('home')}
        onOrder={() => (hasChosen ? openDelivery() : openWhere('bag'))}
      />
    )
  }

  if (screen === 'where') {
    return (
      <Where way={way} before={place} onBack={() => go(cameFrom)} onChoose={choosePlace} />
    )
  }

  if (screen === 'delivery') {
    return (
      <Delivery
        place={way === 'delivery' ? place : null}
        changePlace={(name, value) => setPlace({ ...place, [name]: value })}
        pickup={pickup}
        setPickup={setPickup}
        total={bagTotal(bag, pastryCount).total}
        giftFor={bag.find((item) => item.gift)?.gift.to}
        onChange={() => openWhere('delivery')}
        onBack={() => go('bag')}
        onNext={() => go('pay')}
      />
    )
  }

  if (['pay', 'sending', 'checking', 'paid'].includes(screen)) {
    return (
      <Pay
        step={screen}
        setStep={go}
        bag={bag}
        pastryCount={pastryCount}
        place={way === 'delivery' ? place : null}
        pickup={pickup}
        onBack={() => go('delivery')}
        onPaid={placeOrder}
      />
    )
  }

  if (screen === 'making') {
    return (
      <Making
        key={making}
        item={order.bag[making]}
        number={making + 1}
        total={order.bag.length}
        onDone={nextDrink}
        // Only worth offering when there's more than one drink to watch
        onSkipAll={order.bag.length > 1 ? finishMaking : null}
      />
    )
  }

  if (screen === 'packing') {
    return (
      <Packing
        key={packing}
        pieces={boxes[packing]}
        number={packing + 1}
        total={boxes.length}
        onDone={nextBox}
      />
    )
  }

  if (screen === 'onTheWay') {
    return (
      <OnTheWay
        order={order}
        bag={order.bag}
        onBack={() => go('home')}
        onDone={() => {
          changeOrder({ hasArrived: true })
          go('ready')
        }}
      />
    )
  }

  if (screen === 'ready') {
    return (
      <Ready
        bag={order.bag}
        pastryCount={everyPastry}
        boxes={boxes}
        order={order}
        onHome={() => go('home')}
        onDone={finishOrder}
      />
    )
  }

  return (
    <Home
      bag={bag}
      avoid={avoid}
      pastryCount={pastryCount}
      changePastry={changePastry}
      orders={orders.filter((item) => !item.hasArrived)}
      onOpenOrder={openOrder}
      where={hasChosen ? { way, place } : null}
      onOpenWhere={() => openWhere('home')}
      onOpenDrink={openDrink}
      onOpenBag={() => go('bag')}
      onEditAllergies={() => go('allergies')}
      onGift={() => go('gift')}
    />
  )
}