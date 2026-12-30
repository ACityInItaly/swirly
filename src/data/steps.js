import { canHaveArt } from './options'

// What each step looks like and says while the drink is being made.
// "add" is the name the glass understands. "color" is the colour of the screen behind it.
const coffee = {
  Espresso: { icon: 'bean', color: '#d3a977', title: 'Pulling the espresso' },
  Matcha: {
    icon: 'leaf',
    color: '#d6e0b0',
    title: 'Pouring the matcha',
    note: 'Whisked until it is smooth',
  },
  'Cold brew': {
    icon: 'bean',
    color: '#d3a977',
    title: 'Pouring the cold brew',
    note: 'Straight from the fridge',
  },
}

const shots = { Light: '1 shot', Regular: '2 shots', Strong: '3 shots' }

const onTop = {
  'Whipped cream': {
    icon: 'cream',
    color: '#f0c9c4',
    title: 'A big swirl of cream',
    note: 'Round and round, nice and tall',
  },
  Marshmallows: {
    icon: 'jar',
    color: '#f0c9c4',
    title: 'In go the marshmallows',
    note: 'Some pink, some white',
  },
  'Chocolate curls': {
    icon: 'jar',
    color: '#dfa56b',
    title: 'Chocolate curls on top',
    note: 'A good handful',
  },
  'Biscuit crumbs': {
    icon: 'jar',
    color: '#f2cb8b',
    title: 'A crunch of biscuit',
    note: 'Crumbled right over it',
  },
  Cinnamon: {
    icon: 'shaker',
    color: '#dfa56b',
    title: 'A dusting of cinnamon',
    note: 'Right across the top',
  },
  Cocoa: {
    icon: 'shaker',
    color: '#d3a977',
    title: 'A dusting of cocoa',
    note: 'Right across the top',
  },
}

// Turns one order into a list of steps, in the order a barista does them
export function getSteps({ drink, choices }) {
  const { size, strength, milk, syrup, topping, art } = choices
  const isIced = drink.type === 'Iced'
  const steps = []

  steps.push({
    add: 'Cup',
    icon: 'cup',
    color: drink.color,
    title: 'Grabbing your cup',
    note: `${size}, and clear so you can watch`,
  })

  const addSyrup = {
    add: syrup,
    icon: 'bottle',
    color: '#f2cb8b',
    title: isIced ? `A little ${syrup.toLowerCase()} first` : `In goes the ${syrup.toLowerCase()}`,
    note: isIced ? 'It sits at the bottom until you stir' : 'Stirred into the coffee',
  }

  // Over ice the syrup goes in first. In a hot drink it goes into the coffee, before the milk.
  if (isIced && syrup !== 'None') steps.push(addSyrup)
  if (isIced) {
    steps.push({
      add: 'Ice',
      icon: 'ice',
      color: '#cfd8f2',
      title: 'In goes the ice',
      note: 'Filled right to the top',
    })
  }

  const addCoffee = {
    note: `${shots[strength]}, straight into the cup`,
    ...coffee[drink.base],
    add: drink.base,
  }

  if (strength !== 'None' && !drink.layered) steps.push(addCoffee)
  if (!isIced && syrup !== 'None') steps.push(addSyrup)

  if (milk !== 'None') {
    steps.push({
      add: milk,
      icon: 'jug',
      color: '#e8d9bf',
      title: 'Swirling in the milk',
      note: `${isIced ? 'Cold' : 'Steamed'} ${milk.toLowerCase()} milk`,
    })
  } else if (drink.base !== 'Cold brew') {
    steps.push({
      add: 'Water',
      icon: 'drop',
      color: '#cfd8f2',
      title: 'Topping up with water',
      note: isIced ? 'Nice and cold' : 'Just off the boil',
    })
  }

  if (strength !== 'None' && drink.layered) {
    steps.push({ ...addCoffee, note: 'Slowly, so it sits on top' })
  }

  if (art && canHaveArt(drink, choices)) {
    steps.push({
      add: 'Art',
      icon: 'art',
      color: '#f0c9c4',
      title: Array.isArray(art) ? 'Pouring your drawing' : `Pouring a ${art.toLowerCase()}`,
      note: 'Slow and steady',
    })
  }

  for (const name of topping) steps.push({ add: name, ...onTop[name] })

  steps.push({
    add: 'Lid',
    icon: 'lid',
    color: drink.color,
    title: 'Lid on, sticker on',
    note: isIced ? 'So nothing spills on the way' : 'So it stays hot on the way',
  })
  return steps
}