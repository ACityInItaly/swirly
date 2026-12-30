import { isSafe } from './allergens'

// In the order a barista makes it, so the coffee goes in first.
// If something isn't safe for someone, they get the first safe one in the same list.
export const groups = [
  { title: 'Size', name: 'size', options: ['Small', 'Medium', 'Large'] },
  { title: 'Strength', name: 'strength', options: ['Light', 'Regular', 'Strong'] },
  {
    title: 'Milk',
    name: 'milk',
    options: ['Whole', 'Skimmed', 'Oat', 'Almond', 'Soy', 'Coconut', 'None'],
  },
  {
    title: 'Syrup',
    name: 'syrup',
    options: ['Brown sugar', 'Vanilla', 'Caramel', 'Hazelnut', 'Chocolate', 'Strawberry', 'None'],
  },
  {
    title: 'On top',
    name: 'topping',
    options: [
      'Cinnamon',
      'Cocoa',
      'Marshmallows',
      'Whipped cream',
      'Chocolate curls',
      'Biscuit crumbs',
      'None',
    ],
  },
]

// The usual way to make a drink, with anything unsafe swapped out
export function safeUsual(drink, avoid) {
  const choices = { ...drink.usual }
  for (const { name, options } of groups) {
    if (!isSafe(choices[name], avoid)) {
      choices[name] = options.find((option) => isSafe(option, avoid))
    }
  }
  return choices
}

// What to call an ingredient: "Oat milk", "Strong espresso", "No syrup"
export function nameOf(drink, group, value) {
  const base = drink.base.toLowerCase()
  if (group === 'strength') {
    if (value === 'None') return `No ${base}`
    return value === 'Regular' ? drink.base : `${value} ${base}`
  }
  if (group === 'topping') return value === 'None' ? 'Nothing on top' : value
  return value === 'None' ? `No ${group}` : `${value} ${group}`
}

// Everything in the drink on one line: "espresso, oat milk, caramel syrup"
export function listIngredients(drink, choices) {
  return groups
    .filter((group) => group.name !== 'size' && choices[group.name] !== 'None')
    .map((group) => nameOf(drink, group.name, choices[group.name]).toLowerCase())
    .join(', ')
}