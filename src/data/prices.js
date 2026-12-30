import { pastries } from './pastries'

// What each choice adds to the price. Anything not listed is free.
const extras = {
  Small: -1500,
  Large: 2000,
  Oat: 1500,
  Almond: 1500,
  Soy: 1500,
  Coconut: 1500,
  Strong: 1000,
  'Brown sugar': 1000,
  Vanilla: 1000,
  Caramel: 1000,
  Hazelnut: 1000,
  Chocolate: 1000,
  Strawberry: 1000,
  Marshmallows: 500,
  'Whipped cream': 1000,
  'Chocolate curls': 500,
  'Biscuit crumbs': 500,
}

function addUp(choices) {
  let sum = 0
  // flat() opens up the list of toppings, so each one is counted
  for (const choice of Object.values(choices).flat()) {
    sum += extras[choice] ?? 0
  }
  return sum
}

// The menu price already covers the usual choices, so only count the difference
export function drinkPrice(drink, choices) {
  return drink.price + addUp(choices) - addUp(drink.usual)
}

// Adds up the whole bag. Any pastry takes 20% off the most expensive drink.
export function bagTotal(bag, pastryCount) {
  let total = 0
  let count = 0
  let highest = 0
  let hasPastry = false

  for (const item of bag) {
    const price = drinkPrice(item.drink, item.choices)
    total += price * item.quantity
    count += item.quantity
    highest = Math.max(highest, price)
  }

  for (const pastry of pastries) {
    const quantity = pastryCount[pastry.name] ?? 0
    total += pastry.price * quantity
    count += quantity
    if (quantity > 0) hasPastry = true
  }

  const discount = hasPastry ? highest * 0.2 : 0
  return { total: total - discount, discount, count }
}

export function naira(amount) {
  return '₦' + Math.round(amount).toLocaleString()
}