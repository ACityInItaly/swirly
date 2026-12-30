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
    title: 'On top, as many as you like',
    name: 'topping',
    many: true,
    options: [
      'Whipped cream',
      'Marshmallows',
      'Chocolate curls',
      'Biscuit crumbs',
      'Cinnamon',
      'Cocoa',
      'None',
    ],
  },
]

// Toppings are kept in a list, because a drink can have a few. An empty list means none.
export function isNothing(value) {
  return value === 'None' || value.length === 0
}

// Tap a topping to add it, tap it again to take it off
export function toggle(group, picked, option) {
  if (option === 'None') return []
  return group.options.filter((name) => (name === option) !== picked.includes(name))
}

// The usual way to make a drink, with anything unsafe swapped out
export function safeUsual(drink, avoid) {
  const choices = {}
  for (const { name, options, many } of groups) {
    let choice = drink.usual[name]
    if (!isSafe(choice, avoid)) choice = options.find((option) => isSafe(option, avoid))
    if (many) choice = choice === 'None' ? [] : [choice]
    choices[name] = choice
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
  if (group === 'topping') {
    const [first, ...others] = value
    if (!first) return 'Nothing on top'
    return [first, ...others.map((name) => name.toLowerCase())].join(', ')
  }
  return value === 'None' ? `No ${group}` : `${value} ${group}`
}

// Everything in the drink on one line: "espresso, oat milk, caramel syrup"
export function listIngredients(drink, choices) {
  return groups
    .filter((group) => group.name !== 'size' && !isNothing(choices[group.name]))
    .map((group) => nameOf(drink, group.name, choices[group.name]).toLowerCase())
    .join(', ')
}