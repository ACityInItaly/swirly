import { isSafe } from './allergens'

// In the order a barista makes it, so the coffee goes in first.
// If something isn't safe for someone, they get the first safe one in the same list.
// Toppings that aren't safe are just left out.
export const groups = [
  { title: 'Size', name: 'size', options: ['Small', 'Medium', 'Large'] },
  { title: 'Strength', name: 'strength', options: ['Light', 'Regular', 'Strong'] },
  {
    title: 'Syrup',
    name: 'syrup',
    options: ['Brown sugar', 'Vanilla', 'Caramel', 'Hazelnut', 'Chocolate', 'Strawberry', 'None'],
  },
  {
    title: 'Milk',
    name: 'milk',
    options: ['Whole', 'Skimmed', 'Oat', 'Almond', 'Soy', 'Coconut', 'None'],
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
    const usual = drink.usual[name]
    if (many) choices[name] = usual.filter((option) => isSafe(option, avoid))
    else if (isSafe(usual, avoid)) choices[name] = usual
    else choices[name] = options.find((option) => isSafe(option, avoid))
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

// Art is poured with hot milk foam, so it needs hot milk and nothing covering it
export function canHaveArt(drink, { milk, topping = [] }) {
  return drink.type === 'Hot' && milk && milk !== 'None' && !topping.includes('Whipped cream')
}

// What to call the art. A drawing of their own is a list of lines, not a name.
export function artName(art) {
  return Array.isArray(art) ? 'your own drawing' : `${art.toLowerCase()} art`
}

// What the sticker on the cup says
export function labelOf({ drink, gift }) {
  return gift ? `For ${gift.to}` : drink.name
}

// Everything in the drink on one line: "espresso, oat milk, caramel syrup"
export function listIngredients(drink, choices) {
  const list = groups
    .filter((group) => group.name !== 'size' && !isNothing(choices[group.name]))
    .map((group) => nameOf(drink, group.name, choices[group.name]).toLowerCase())

  if (choices.art) list.push(artName(choices.art))
  return list.join(', ')
}