import { useEffect, useRef, useState } from 'react'

// Every screen is a step in the browser's history, so the phone's back button goes back one screen.
// The number is how many steps that screen is from home.
const steps = {
  welcome: 0,
  home: 0,
  allergies: 1,
  gift: 1,
  customise: 1,
  bag: 1,
  delivery: 2,
  pay: 3,
  sending: 4,
}

// It's being paid for or made, so the back button does nothing
const stay = ['checking', 'paid', 'making', 'packing']
// It's already paid for, so back goes to the menu and never to the payment screen
const bought = ['onTheWay', 'ready']

function findDepth(screen, from) {
  // These two open on top of whatever screen they came from
  if (screen === 'where' || screen === 'drawing') return from.depth + 1
  if (screen === 'customise' && from.screen === 'drawing') return from.depth - 1
  if (screen === 'customise' && from.screen === 'gift') return 2
  // Anything that isn't on the list takes the place of the screen before it
  return steps[screen] ?? Math.max(1, from.depth)
}

export function useScreens(first) {
  const [here, setHere] = useState({ screen: first, depth: 0 })
  const now = useRef(here) // the same thing, but always up to date
  const landing = useRef(null) // where we're about to be, after going back a few steps
  const next = useRef(null) // a screen they opened before we got there

  function show(place) {
    // The drawing pad opens on top of the drink, so the page behind it shouldn't move
    const isPad = place.screen === 'drawing' || now.current.screen === 'drawing'
    now.current = place
    setHere(place)
    if (!isPad) window.scrollTo(0, 0)
  }

  // Goes back some steps, then turns the step it lands on into this screen
  function land(place, count) {
    if (count === 0) {
      window.history.replaceState(place, '')
    } else {
      landing.current = place
      window.history.go(-count)
    }
  }

  function go(screen) {
    const place = { screen, depth: findDepth(screen, now.current) }
    const count = now.current.depth - place.depth
    if (landing.current) next.current = place
    else if (count < 0) window.history.pushState(place, '')
    else land(place, count)
    show(place)
  }

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    // After a refresh, the browser still remembers how deep we were
    if (!landing.current) land(now.current, window.history.state?.depth ?? 0)

    function onBack({ state }) {
      const place = state ?? { screen: 'home', depth: 0 }
      const { screen, depth } = now.current

      if (landing.current) {
        window.history.replaceState(landing.current, '')
        landing.current = null
        if (next.current) window.history.pushState(next.current, '')
        next.current = null
      } else if (place.depth > depth || (place.depth < depth && stay.includes(screen))) {
        window.history.go(depth - place.depth) // no going forward, and no leaving yet
      } else if (place.depth < depth && bought.includes(screen)) {
        const home = { screen: 'home', depth: 0 }
        land(home, place.depth)
        show(home)
      } else if (place.depth < depth) {
        show(place)
      }
    }

    window.addEventListener('popstate', onBack)
    return () => window.removeEventListener('popstate', onBack)
  }, [])

  return [here.screen, go]
}