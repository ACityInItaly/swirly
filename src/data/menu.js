import latteAndLove from '../assets/drinks/latte-and-love.webp'
import icedLatte from '../assets/drinks/iced-latte.webp'
import mocha from '../assets/drinks/mocha.webp'
import icedCaramel from '../assets/drinks/iced-caramel.webp'
import cappuccino from '../assets/drinks/cappuccino.webp'
import icedMatcha from '../assets/drinks/iced-matcha.webp'
import americano from '../assets/drinks/americano.webp'
import coldBrew from '../assets/drinks/cold-brew.webp'

// A recipe comes ready-made, and people can change it. They build a plain one themselves.
export const menu = [
  {
    name: 'Latte & Love',
    kind: 'recipe',
    note: 'Warm, soft and cosy',
    price: 12700,
    type: 'Hot',
    base: 'Espresso',
    color: '#e3cba2',
    image: latteAndLove,
    usual: { size: 'Medium', milk: 'Whole', strength: 'Regular', topping: 'Cinnamon', syrup: 'None' },
  },
  {
    name: 'Iced latte',
    kind: 'plain',
    note: 'Smooth, cool and easy',
    price: 12900,
    type: 'Iced',
    base: 'Espresso',
    color: '#cfd8f2',
    image: icedLatte,
    usual: { size: 'Medium', milk: 'Whole', strength: 'Regular', topping: 'None', syrup: 'None' },
  },
  {
    name: 'Mocha',
    kind: 'recipe',
    note: 'Rich, like dessert in a cup',
    price: 13500,
    type: 'Hot',
    base: 'Espresso',
    color: '#ddb59a',
    image: mocha,
    usual: { size: 'Medium', milk: 'Whole', strength: 'Regular', topping: 'Cocoa', syrup: 'Chocolate' },
  },
  {
    name: 'Iced caramel',
    kind: 'recipe',
    note: 'Sweet, buttery and ice cold',
    price: 13900,
    type: 'Iced',
    base: 'Espresso',
    color: '#f2cb8b',
    image: icedCaramel,
    usual: { size: 'Medium', milk: 'Oat', strength: 'Regular', topping: 'None', syrup: 'Caramel' },
  },
  {
    name: 'Cappuccino',
    kind: 'plain',
    note: 'Bold, but light as a cloud',
    price: 12000,
    type: 'Hot',
    base: 'Espresso',
    color: '#e3cba2',
    image: cappuccino,
    usual: { size: 'Medium', milk: 'Whole', strength: 'Regular', topping: 'Cocoa', syrup: 'None' },
  },
  {
    name: 'Iced matcha',
    kind: 'recipe',
    note: 'Fresh, earthy and calming',
    price: 14200,
    type: 'Iced',
    base: 'Matcha',
    color: '#d6e0b0',
    image: icedMatcha,
    usual: { size: 'Medium', milk: 'Oat', strength: 'Regular', topping: 'None', syrup: 'None' },
  },
  {
    name: 'Americano',
    kind: 'plain',
    note: 'Strong, simple, no fuss',
    price: 9000,
    type: 'Hot',
    base: 'Espresso',
    color: '#e8dfd2',
    image: americano,
    usual: { size: 'Medium', milk: 'None', strength: 'Regular', topping: 'None', syrup: 'None' },
  },
  {
    name: 'Cold brew',
    kind: 'plain',
    note: 'Dark, smooth and mellow',
    price: 10500,
    type: 'Iced',
    base: 'Cold brew',
    color: '#cfd8f2',
    image: coldBrew,
    usual: { size: 'Medium', milk: 'None', strength: 'Regular', topping: 'None', syrup: 'None' },
  },
]