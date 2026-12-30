import { useEffect, useState } from 'react'
import { menu } from './data/menu'
import Home from './screens/Home'
import Customise from './screens/Customise'
import Bag from './screens/Bag'
import Making from './screens/Making'
import Ready from './screens/Ready'
import Welcome from './screens/Welcome'

export default function App() {
  const [screen, setScreen] = useState('welcome')
  const [drink, setDrink] = useState(menu[0])
  const [bag, setBag] = useState([])
  const [hasPastry, setHasPastry] = useState(false)
  const [pastryCount, setPastryCount] = useState({})
  const [orderNumber, setOrderNumber] = useState(24)

    // The strip behind the phone's clock takes the colour of the screen under it
  let edge = 'var(--milk)'
  if (screen === 'welcome' || screen === 'ready') edge = 'var(--latte)'
  if (screen === 'customise') edge = drink.color
  if (screen === 'making') edge = bag[0].drink.color

  useEffect(() => {
    document.body.style.setProperty('--edge', edge)
  }, [edge])

  function go(name) {
    setScreen(name)
    window.scrollTo(0, 0)
  }

  function openDrink(chosen) {
    setDrink(chosen)
    go('customise')
  }

  function addToBag(choices) {
    setBag([...bag, { id: Date.now(), drink, choices, quantity: 1 }])
    go('bag')
  }
  
  function changePastry(name, amount) {
    const count = pastryCount[name] ?? 0
    setPastryCount({ ...pastryCount, [name]: count + amount })
  }

  function finishOrder() {
    setBag([])
    setHasPastry(false)
    setOrderNumber(orderNumber + 1)
    go('home')
  }

  if (screen === 'welcome') {
    return <Welcome onStart={() => go('home')} />
  }

  if (screen === 'customise') {
    return <Customise drink={drink} onBack={() => go('home')} onAdd={addToBag} />
  }

  if (screen === 'bag') {
    return (
      <Bag
        bag={bag}
        setBag={setBag}
        hasPastry={hasPastry}
        setHasPastry={setHasPastry}
        onBack={() => go('home')}
        onOrder={() => go('making')}
      />
    )
  }

  if (screen === 'making') {
    return <Making item={bag[0]} onDone={() => go('ready')} />
  }

  if (screen === 'ready') {
    return <Ready drink={bag[0].drink} orderNumber={orderNumber} onDone={finishOrder} />
  }

    return (
    <Home
      pastryCount={pastryCount}
      changePastry={changePastry}
      onOpenDrink={openDrink}
      onOpenBag={() => go('bag')}
    />
  )
}