import { menu } from './menu'

// The browser's own little cupboard. What we put in it is still there after a refresh.
const name = 'swirly'

export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(name)) ?? {}
    // Only the drink's name was saved, so find the whole drink in the menu again
    const bag = (saved.bag ?? [])
      .map((item) => ({ ...item, drink: menu.find((drink) => drink.name === item.drink) }))
      .filter((item) => item.drink)
    return { ...saved, bag }
  } catch {
    // Nothing saved yet, or the browser doesn't allow it
    return { bag: [] }
  }
}

export function save(everything) {
  const bag = everything.bag.map((item) => ({ ...item, drink: item.drink.name }))
  try {
    localStorage.setItem(name, JSON.stringify({ ...everything, bag }))
  } catch {
    // It still works, it just won't be remembered
  }
}