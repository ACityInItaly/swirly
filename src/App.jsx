import { useEffect, useState } from 'react'
import { menu } from './data/menu'
import { kitchen, quote } from './data/delivery'
import { packBoxes } from './data/pastries'
import { bagTotal, countPastries } from './data/prices'
import { newCode, rightNow } from './data/rider'
import { load, save } from './data/saved'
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

const emptyGift = { to: '', from: '', note: '', avoid: [], drink: null, pastry: null }

export default function App() {
  // What was here before the last refresh
  const [saved] = useState(load)

  const [screen, setScreen] = useState(() => {
    // Refreshed in the middle of an order? Go back to it, because it's already paid for.
    if (saved.order?.place && !saved.order.hasArrived) return 'onTheWay'
    if (saved.order) return 'ready'
    return saved.hasAnswered ? 'home' : 'welcome'
  })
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
  const [order, setOrder] = useState(saved.order ?? null)

  const everyPastry = countPastries(bag, pastryCount)
  const boxes = packBoxes(everyPastry)

  // Only worth offering when there's more than one drink to watch
  const skipAll = bag.length > 1 ? finishMaking : null

  // The strip behind the phone's clock takes the colour of the screen under it
  let edge = 'var(--milk)'
  if (['welcome', 'allergies', 'ready'].includes(screen)) edge = 'var(--latte)'
  if (screen === 'customise') edge = drink.color
  if (screen === 'making') edge = bag[making].drink.color
  if (screen === 'packing') edge = '#cfd8f2'
  if (['delivery', 'onTheWay'].includes(screen)) edge = '#f4e9d3'

  useEffect(() => {
    document.body.style.setProperty('--edge', edge)
  }, [edge])

  // Save again every time one of these changes
  useEffect(() => {
    save({ avoid, hasAnswered, bag, pastryCount, orderNumber, way, place, order })
  }, [avoid, hasAnswered, bag, pastryCount, orderNumber, way, place, order])

  function go(name) {
    setScreen(name)
    window.scrollTo(0, 0)
  }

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

  function goToPay(newPlace, newPickup) {
    if (newPlace) setPlace(newPlace)
    else setPickup(newPickup)
    go('pay')
  }

  // Drinks first, then pastry boxes, then the rider or the counter
  function placeOrder(method, total) {
    const isDelivery = way === 'delivery'
    setOrder({
      number: orderNumber,
      method,
      total,
      place: isDelivery ? place : null,
      ride: isDelivery ? quote(place.metres).ride : null,
      code: newCode(),
      leftAt: rightNow(),
      // The time they picked, unless paying took so long that we need a bit more
      readyAt: isDelivery ? null : Math.max(pickup.at, rightNow() + kitchen * 60000),
    })
    setMaking(0)
    setPacking(0)
    if (bag.length > 0) go('making')
    else packPastries()
  }

  function packPastries() {
    if (boxes.length > 0) go('packing')
    else finishMaking()
  }

  // Everything is made. A delivery leaves now, and a pick up waits at the counter.
  function finishMaking() {
    if (order.place) {
      setOrder({ ...order, leftAt: rightNow() })
      go('onTheWay')
    } else {
      go('ready')
    }
  }

  function nextDrink() {
    if (making + 1 < bag.length) setMaking(making + 1)
    else packPastries()
  }

  function nextBox() {
    if (packing + 1 < boxes.length) setPacking(packing + 1)
    else finishMaking()
  }

  function finishOrder() {
    setBag([])
    setPastryCount({})
    setOrderNumber(orderNumber + 1)
    setOrder(null)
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

  if (screen === 'customise') {
    return (
      <Customise
        drink={drink}
        avoid={gift ? gift.avoid : avoid}
        gift={gift}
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
        onOrder={() => go('delivery')}
      />
    )
  }

  if (screen === 'delivery') {
    return (
      <Delivery
        way={way}
        setWay={setWay}
        before={place}
        timeBefore={pickup}
        total={bagTotal(bag, pastryCount).total}
        giftFor={bag.find((item) => item.gift)?.gift.to}
        onBack={() => go('bag')}
        onNext={goToPay}
      />
    )
  }

  if (screen === 'pay') {
    return (
      <Pay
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
        item={bag[making]}
        number={making + 1}
        total={bag.length}
        onDone={nextDrink}
        onSkipAll={skipAll}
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
        bag={bag}
        onDone={() => {
          // It has arrived, so a refresh shouldn't bring the map back
          setOrder({ ...order, hasArrived: true })
          go('ready')
        }}
      />
    )
  }

  if (screen === 'ready') {
    return (
      <Ready bag={bag} pastryCount={everyPastry} boxes={boxes} order={order} onDone={finishOrder} />
    )
  }

  return (
    <Home
      bag={bag}
      avoid={avoid}
      pastryCount={pastryCount}
      changePastry={changePastry}
      onOpenDrink={openDrink}
      onOpenBag={() => go('bag')}
      onEditAllergies={() => go('allergies')}
      onGift={() => go('gift')}
    />
  )
}