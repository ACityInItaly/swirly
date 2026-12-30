import { useEffect, useState } from 'react'
import { menu } from './data/menu'
import { packBoxes } from './data/pastries'
import { countPastries } from './data/prices'
import Allergies from './screens/Allergies'
import Home from './screens/Home'
import Customise from './screens/Customise'
import Bag from './screens/Bag'
import Gift from './screens/Gift'
import Making from './screens/Making'
import Packing from './screens/Packing'
import Ready from './screens/Ready'
import Welcome from './screens/Welcome'

export default function App() {
  const [screen, setScreen] = useState('welcome')
  const [avoid, setAvoid] = useState([])
  const [hasAnswered, setHasAnswered] = useState(false)
  const [drink, setDrink] = useState(menu[0])
  const [gift, setGift] = useState(null)
  const [bag, setBag] = useState([])
  const [pastryCount, setPastryCount] = useState({})
  const [making, setMaking] = useState(0)
  const [packing, setPacking] = useState(0)
  const [orderNumber, setOrderNumber] = useState(24)

  const everyPastry = countPastries(bag, pastryCount)
  const boxes = packBoxes(everyPastry)

  // The strip behind the phone's clock takes the colour of the screen under it
  let edge = 'var(--milk)'
  if (['welcome', 'allergies', 'ready'].includes(screen)) edge = 'var(--latte)'
  if (screen === 'customise') edge = drink.color
  if (screen === 'making') edge = bag[making].drink.color
  if (screen === 'packing') edge = '#cfd8f2'

  useEffect(() => {
    document.body.style.setProperty('--edge', edge)
  }, [edge])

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
    go('bag')
  }

  // Drinks first, then pastry boxes, then ready
  function placeOrder() {
    setMaking(0)
    setPacking(0)
    if (bag.length > 0) go('making')
    else packPastries()
  }

  function packPastries() {
    go(boxes.length > 0 ? 'packing' : 'ready')
  }

  function nextDrink() {
    if (making + 1 < bag.length) setMaking(making + 1)
    else packPastries()
  }

  function nextBox() {
    if (packing + 1 < boxes.length) setPacking(packing + 1)
    else go('ready')
  }

  function finishOrder() {
    setBag([])
    setPastryCount({})
    setOrderNumber(orderNumber + 1)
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
        onBack={() => go('home')}
        onAdd={addToBag}
      />
    )
  }

  if (screen === 'gift') {
    return (
      <Gift onBack={() => go('home')} onNext={(newGift, chosen) => openDrink(chosen, newGift)} />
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
        onOrder={placeOrder}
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

  if (screen === 'ready') {
    return (
      <Ready
        bag={bag}
        pastryCount={everyPastry}
        boxes={boxes}
        orderNumber={orderNumber}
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
      onOpenDrink={openDrink}
      onOpenBag={() => go('bag')}
      onEditAllergies={() => go('allergies')}
      onGift={() => go('gift')}
    />
  )
}