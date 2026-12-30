// What each choice adds to the price. Anything not listed is free.
const extras = {
  Small: -1500,
  Large: 2000,
  Oat: 1500,
  Almond: 1500,
  Strong: 1000,
  Vanilla: 1000,
  Caramel: 1000,
  Chocolate: 1000,
}

export const pastryPrice = 5000

function addUp(choices) {
  let sum = 0
  for (const choice of Object.values(choices)) {
    sum += extras[choice] ?? 0
  }
  return sum
}

// The menu price already covers the usual choices, so only count the difference
export function drinkPrice(drink, choices) {
  return drink.price + addUp(choices) - addUp(drink.usual)
}

export function bagTotal(bag, hasPastry) {
  let total = 0
  let highest = 0

  for (const item of bag) {
    const price = drinkPrice(item.drink, item.choices)
    total += price * item.quantity
    highest = Math.max(highest, price)
  }

  const discount = hasPastry ? highest * 0.2 : 0
  if (hasPastry) total += pastryPrice - discount

  return { total, discount }
}

export function naira(amount) {
  return '₦' + Math.round(amount).toLocaleString()
}