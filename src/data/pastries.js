import cinnamonSwirl from '../assets/pastries/cinnamon-swirl.webp'
import butterCroissant from '../assets/pastries/butter-croissant.webp'
import meatPie from '../assets/pastries/meat-pie.webp'
import chocolateDoughnut from '../assets/pastries/chocolate-doughnut.webp'
import blueberryMuffin from '../assets/pastries/blueberry-muffin.webp'
import ricePuffBar from '../assets/pastries/rice-puff-bar.webp'
import chocolateChipCookies from '../assets/pastries/chocolate-chip-cookies.webp'

export const pastries = [
  { name: 'Cinnamon swirl', price: 5000, color: '#ddb59a', image: cinnamonSwirl },
  { name: 'Butter croissant', price: 4500, color: '#cfd8f2', image: butterCroissant },
  { name: 'Meat pie', price: 3500, color: '#d6e0b0', image: meatPie },
  { name: 'Chocolate doughnut', price: 4000, color: '#f2cb8b', image: chocolateDoughnut },
  { name: 'Blueberry muffin', price: 4500, color: '#e3cba2', image: blueberryMuffin },
  { name: 'Choc chip cookies', price: 4000, color: '#cfd8f2', image: chocolateChipCookies },
  { name: 'Rice puff bar', price: 3000, color: '#d6e0b0', image: ricePuffBar },
]

// Sorts the pastries into boxes, four to a box
export function packBoxes(pastryCount) {
  const pieces = []
  for (const pastry of pastries) {
    for (let i = 0; i < (pastryCount[pastry.name] ?? 0); i++) pieces.push(pastry)
  }

  const boxes = []
  for (let i = 0; i < pieces.length; i += 4) boxes.push(pieces.slice(i, i + 4))
  return boxes
}