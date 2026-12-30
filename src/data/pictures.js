// Every picture in a folder, all at once
const drinks = import.meta.glob('../assets/drinks/*.webp', { eager: true, import: 'default' })
const sets = import.meta.glob('../assets/sets/*.webp', { eager: true, import: 'default' })

// "Latte & Love" is saved as latte-and-love.webp
function fileOf(name) {
  return name.toLowerCase().replace('&', 'and').replaceAll(' ', '-') + '.webp'
}

export function drinkPicture(name) {
  return drinks[`../assets/drinks/${fileOf(name)}`]
}

// The 3D background for a drink or a pastry.
// The plain colour shows for a moment while the picture loads.
export function backdrop({ name, color }) {
  const picture = sets[`../assets/sets/${fileOf(name)}`]
  return { background: `${color} url(${picture}) center / cover` }
}