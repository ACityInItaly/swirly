import { useEffect, useState } from 'react'
import { takePicture } from '../pour/pour'
import blank from '../assets/blank.svg'

// Photos we've already taken, so each one is only taken once
const album = {}

// They wait in line, so the phone never has to draw two cups at once
let line = Promise.resolve()

function take(name, drink, choices) {
  line = line.then(async () => {
    album[name] ??= await takePicture({
      drink,
      choices: { ...choices, size: 'Medium' },
      glass: true,
    })
  })
  return line
}

// Everything about a drink that you can see through the glass
function looks({ strength, milk, syrup, topping, art }) {
  return JSON.stringify([strength, milk === 'None', syrup, topping, art ?? 'Swirl'])
}

// The photo from the menu, if that's how the drink really looks. If not, it takes a new one.
export default function DrinkPhoto({ drink, choices, style }) {
  const name = drink.name + looks(choices)
  const isUsual = looks(choices) === looks(drink.usual)
  const [, setTaken] = useState('')

  useEffect(() => {
    if (isUsual || album[name]) return
    let open = true
    take(name, drink, choices).then(() => {
      if (open) setTaken(name)
    })
    return () => {
      open = false
    }
  }, [name, isUsual, drink, choices])

  return <img src={isUsual ? drink.image : (album[name] ?? blank)} alt="" style={style} />
}