// How far we go, what it costs and how long it takes
export const farthest = 5000 // metres. Any further and the coffee gets cold.
export const kitchen = 6 // minutes to make an order

export function quote(metres) {
  const km = metres / 1000
  // ₦1,000 for the first kilometre, then ₦200 for every half kilometre after that
  const fee = 1000 + Math.max(0, Math.ceil((km - 1) * 2)) * 200
  // About 4 minutes a kilometre on a bike in Lagos traffic, and 3 to park and find the door
  const ride = Math.ceil(km * 4) + 3
  return { fee, ride, minutes: kitchen + ride }
}

// "3:42 pm", this many minutes from now
export function clock(minutes, from = Date.now()) {
  const time = new Date(from + minutes * 60000)
  return time.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true })
}

export function distance(metres) {
  return metres < 1000 ? `${Math.round(metres / 50) * 50} m` : `${(metres / 1000).toFixed(1)} km`
}

// When someone can pick up. The number is how many minutes from now.
export const pickupTimes = [
  { name: 'As soon as it’s ready', minutes: kitchen },
  { name: 'In 20 minutes', minutes: 20 },
  { name: 'In 40 minutes', minutes: 40 },
  { name: 'In an hour', minutes: 60 },
]

// Works out the time on the clock as soon as they choose, so it can't change later
export function pickupAt(time) {
  return { ...time, at: Date.now() + time.minutes * 60000 }
}

export const handovers = [
  'Call me',
  'Meet me outside',
  'Leave it at the gate',
  'Give it to security',
]

// These have lots of doors, so ask something more useful than a house number.
// First the question, then an example.
export const bigPlaces = {
  Unilag: ['Which hall, faculty or gate?', 'Jaja Hall, or the main gate'],
  Yabatech: ['Which hostel, school or gate?', 'The main gate'],
  LUTH: ['Which ward, clinic or gate?', 'The main gate'],
  'Igbobi Hospital': ['Which ward, clinic or gate?', 'The main gate'],
  'Igbobi College': ['Which block or gate?', 'The main gate'],
  'CMS Grammar School': ['Which block or gate?', 'The main gate'],
  'Tejuosho Market': ['Which shop or entrance?', 'Shop 12, first floor'],
  'Oyingbo Market': ['Which shop or entrance?', 'The front entrance'],
  'National Stadium': ['Which gate?', 'The main gate'],
  'Teslim Balogun Stadium': ['Which gate?', 'The main gate'],
  'National Theatre': ['Which entrance?', 'The main entrance'],
  'Yaba Station': ['Which entrance?', 'The main entrance'],
  'Mobolaji Johnson Station': ['Which entrance?', 'The main entrance'],
}

// "Jaja Hall, Unilag", or just "Unilag" if they left the first part empty
export function addressOf(place) {
  return [place.house, placeName(place)].filter(Boolean).join(', ')
}

// What to call a place: the name they searched for, or the closest thing to the pin
export function placeName({ name, landmark, street, area }) {
  return name ?? landmark ?? street ?? area
}