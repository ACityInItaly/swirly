import { drinkPicture } from './pictures'

// Swirly recipes come ready-made, with their own names. People can still change anything in them.
const recipes = [
  {
    name: 'Latte & Love',
    note: 'A brown sugar and cinnamon latte',
    price: 12700,
    type: 'Hot',
    base: 'Espresso',
    color: '#e3cba2',
    lid: '#3a1a0f',
    usual: {
      size: 'Medium',
      strength: 'Regular',
      syrup: 'Brown sugar',
      milk: 'Whole',
      topping: ['Cinnamon'],
    },
  },
  {
    name: 'Mocha & Midnight',
    note: 'Dark chocolate mocha under a cloud of cream',
    price: 13500,
    type: 'Hot',
    base: 'Espresso',
    color: '#ddb59a',
    lid: '#26100a',
    usual: {
      size: 'Medium',
      strength: 'Regular',
      syrup: 'Chocolate',
      milk: 'Whole',
      topping: ['Whipped cream', 'Chocolate curls'],
    },
  },
  {
    name: 'Caramel & Clouds',
    note: 'Iced caramel latte with cream and biscuit',
    price: 13900,
    type: 'Iced',
    base: 'Espresso',
    color: '#f2cb8b',
    lid: '#b5670f',
    layered: true, // poured in layers, with the coffee going in last
    usual: {
      size: 'Medium',
      strength: 'Regular',
      syrup: 'Caramel',
      milk: 'Oat',
      topping: ['Whipped cream', 'Biscuit crumbs'],
    },
  },
  {
    name: 'Matcha & Meadow',
    note: 'Strawberry, then milk, then matcha on top',
    price: 14200,
    type: 'Iced',
    base: 'Matcha',
    color: '#f6d0d3',
    lid: '#48611a',
    layered: true, // the matcha goes in last, so it sits on top
    usual: {
      size: 'Medium',
      strength: 'Regular',
      syrup: 'Strawberry',
      milk: 'Whole',
      topping: [],
    },
  },
]

// The basics, which people build themselves
const basics = [
  {
    name: 'Latte',
    note: 'Add chocolate and it’s a mocha',
    price: 12000,
    type: 'Hot',
    base: 'Espresso',
    color: '#ddb59a',
    lid: '#5b3018',
  },
  {
    name: 'Cappuccino',
    note: 'Bold, but light as a cloud',
    price: 12000,
    type: 'Hot',
    base: 'Espresso',
    color: '#e3cba2',
    lid: '#5b3018',
  },
  {
    name: 'Americano',
    note: 'Strong, simple, no fuss',
    price: 9000,
    type: 'Hot',
    base: 'Espresso',
    color: '#e8dfd2',
    lid: '#1a0d08',
  },
  {
    name: 'Iced latte',
    note: 'Smooth, cool and easy',
    price: 12900,
    type: 'Iced',
    base: 'Espresso',
    color: '#cfd8f2',
    lid: '#7a4522',
  },
  {
    name: 'Iced matcha',
    note: 'Fresh, earthy and calming',
    price: 13500,
    type: 'Iced',
    base: 'Matcha',
    color: '#d6e0b0',
    lid: '#5c7a22',
  },
  {
    name: 'Cold brew',
    note: 'Dark, smooth and mellow',
    price: 10500,
    type: 'Iced',
    base: 'Cold brew',
    color: '#cfd8f2',
    lid: '#2a1610',
  },
]

// An americano and a cold brew have no milk, unless someone asks for it
function plainUsual({ name }) {
  const isBlack = name === 'Americano' || name === 'Cold brew'
  return {
    size: 'Medium',
    strength: 'Regular',
    syrup: 'None',
    milk: isBlack ? 'None' : 'Whole',
    topping: name === 'Cappuccino' ? ['Cocoa'] : [],
  }
}

export const menu = [
  ...recipes.map((drink) => ({ ...drink, kind: 'recipe', image: drinkPicture(drink.name) })),
  ...basics.map((drink) => ({
    ...drink,
    kind: 'plain',
    image: drinkPicture(drink.name),
    usual: plainUsual(drink),
  })),
]