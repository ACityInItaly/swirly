import latteAndLove from '../assets/drinks/latte-and-love.webp'
import icedLatte from '../assets/drinks/iced-latte.webp'
import mocha from '../assets/drinks/mocha.webp'
import icedCaramel from '../assets/drinks/iced-caramel.webp'
import cappuccino from '../assets/drinks/cappuccino.webp'
import icedMatcha from '../assets/drinks/iced-matcha.webp'
import americano from '../assets/drinks/americano.webp'
import coldBrew from '../assets/drinks/cold-brew.webp'

export const menu = [
  {
    name: 'Latte & Love',
    note: 'Cinnamon latte with our milk swirl',
    price: 12700,
    type: 'Hot',
    base: 'Espresso',
    color: '#e3cba2',
    image: latteAndLove,
    usual: { size: 'Medium', milk: 'Whole', strength: 'Regular', topping: 'Cinnamon', syrup: 'None' },
  },
  {
    name: 'Iced latte',
    note: 'Espresso, cold milk, ice',
    price: 10200,
    type: 'Iced',
    base: 'Espresso',
    color: '#cfd8f2',
    image: icedLatte,
    usual: { size: 'Medium', milk: 'Whole', strength: 'Regular', topping: 'None', syrup: 'None' },
  },
  {
    name: 'Mocha',
    note: 'Chocolate, espresso, steamed milk',
    price: 16500,
    type: 'Hot',
    base: 'Espresso',
    color: '#ddb59a',
    image: mocha,
    usual: { size: 'Medium', milk: 'Whole', strength: 'Regular', topping: 'Cocoa', syrup: 'Chocolate' },
  },
  {
    name: 'Iced caramel',
    note: 'Caramel first, then the rest',
    price: 13900,
    type: 'Iced',
    base: 'Espresso',
    color: '#f2cb8b',
    image: icedCaramel,
    usual: { size: 'Medium', milk: 'Oat', strength: 'Regular', topping: 'None', syrup: 'Caramel' },
  },
  {
    name: 'Cappuccino',
    note: 'Less milk, a lot more foam',
    price: 12000,
    type: 'Hot',
    base: 'Espresso',
    color: '#e3cba2',
    image: cappuccino,
    usual: { size: 'Medium', milk: 'Whole', strength: 'Regular', topping: 'Cocoa', syrup: 'None' },
  },
  {
    name: 'Iced matcha',
    note: 'Whisked matcha over oat milk',
    price: 14200,
    type: 'Iced',
    base: 'Matcha',
    color: '#d6e0b0',
    image: icedMatcha,
    usual: { size: 'Medium', milk: 'Oat', strength: 'Regular', topping: 'None', syrup: 'None' },
  },
  {
    name: 'Americano',
    note: 'Espresso and hot water',
    price: 15000,
    type: 'Hot',
    base: 'Espresso',
    color: '#e8dfd2',
    image: americano,
    usual: { size: 'Medium', milk: 'None', strength: 'Regular', topping: 'None', syrup: 'None' },
  },
  {
    name: 'Cold brew',
    note: 'Steeped slowly, served over ice',
    price: 10500,
    type: 'Iced',
    base: 'Cold brew',
    color: '#cfd8f2',
    image: coldBrew,
    usual: { size: 'Medium', milk: 'None', strength: 'Regular', topping: 'None', syrup: 'None' },
  },
]