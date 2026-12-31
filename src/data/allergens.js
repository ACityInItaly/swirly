export const allergens = ['Dairy', 'Nuts', 'Gluten', 'Eggs', 'Soy', 'Coconut']

// What each thing has in it. Anything not listed has none of the six.
export const contains = {
  // Milks
  Whole: ['Dairy'],
  Skimmed: ['Dairy'],
  Oat: ['Gluten'],
  Almond: ['Nuts'],
  Soy: ['Soy'],
  Coconut: ['Coconut'],

  // Syrups and toppings
  Caramel: ['Dairy'],
  Hazelnut: ['Nuts'],
  Chocolate: ['Soy'],
  'Whipped cream': ['Dairy'],
  'Chocolate curls': ['Dairy', 'Soy'],
  'Biscuit crumbs': ['Gluten'],

  // Pastries
  'Cinnamon swirl': ['Gluten', 'Dairy', 'Eggs'],
  'Butter croissant': ['Gluten', 'Dairy', 'Eggs'],
  'Meat pie': ['Gluten', 'Dairy', 'Eggs'],
  'Chocolate doughnut': ['Gluten', 'Dairy', 'Eggs', 'Soy'],
  'Blueberry muffin': ['Gluten', 'Dairy', 'Eggs'],
  'Choc chip cookies': ['Gluten', 'Dairy', 'Eggs', 'Soy'],
  'Rice puff bar': ['Gluten', 'Dairy'], // butter, and barley malt in the rice puffs
}

// Both of these take one name, or a list of names

// "has dairy, eggs", or nothing if there is nothing to add
export function hasText(names) {
  const list = [names].flat()
  const found = allergens.filter(
    (allergen) =>
      !list.includes(allergen) && list.some((name) => contains[name]?.includes(allergen)),
  )
  return found.length > 0 ? `has ${found.join(', ').toLowerCase()}` : ''
}

export function isSafe(names, avoid) {
  return ![names].flat().some((name) => contains[name]?.some((has) => avoid.includes(has)))
}