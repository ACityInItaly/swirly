import latteAndLove from '../assets/cups/latte-and-love.webp'
import icedLatte from '../assets/cups/iced-latte.webp'
import mocha from '../assets/cups/mocha.webp'
import icedCaramel from '../assets/cups/iced-caramel.webp'
import cappuccino from '../assets/cups/cappuccino.webp'
import icedMatcha from '../assets/cups/iced-matcha.webp'
import americano from '../assets/cups/americano.webp'
import coldBrew from '../assets/cups/cold-brew.webp'

// The takeaway cup for each drink. Every lid has its own colour.
export const cups = {
  'Latte & Love': { image: latteAndLove, lid: '#3a1a0f' },
  'Iced latte': { image: icedLatte, lid: '#7a4522' },
  Mocha: { image: mocha, lid: '#26100a' },
  'Iced caramel': { image: icedCaramel, lid: '#b5670f' },
  Cappuccino: { image: cappuccino, lid: '#5b3018' },
  'Iced matcha': { image: icedMatcha, lid: '#5c7a22' },
  Americano: { image: americano, lid: '#1a0d08' },
  'Cold brew': { image: coldBrew, lid: '#2a1610' },
}