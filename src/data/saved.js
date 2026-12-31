import { menu } from './menu'

// The browser's own little cupboard. What we put in it is still there after a refresh.
const name = 'swirly'

// Only the drink's name is saved, so find the whole drink in the menu again
function unpack(bag = []) {
  return bag
    .map((item) => ({ ...item, drink: menu.find((drink) => drink.name === item.drink) }))
    .filter((item) => item.drink)
}

function pack(bag) {
  return bag.map((item) => ({ ...item, drink: item.drink.name }))
}

export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(name)) ?? {}
    // An order from hours ago is long gone, even if they never told us they got it
    const orders = (saved.orders ?? [])
      .filter((order) => Date.now() - order.leftAt < 4 * 60 * 60000)
      .map((order) => ({ ...order, bag: unpack(order.bag) }))
    return { ...saved, bag: unpack(saved.bag), orders }
  } catch {
    // Nothing saved yet, or the browser doesn't allow it
    return { bag: [], orders: [] }
  }
}

export function save(everything) {
  const bag = pack(everything.bag)
  const orders = everything.orders.map((order) => ({ ...order, bag: pack(order.bag) }))
  try {
    localStorage.setItem(name, JSON.stringify({ ...everything, bag, orders }))
  } catch {
    // It still works, it just won't be remembered
  }
}