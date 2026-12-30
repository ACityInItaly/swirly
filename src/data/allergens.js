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
  'Meat pie': ['Gluten', 'Eggs'],
  'Chocolate doughnut': ['Gluten', 'Dairy', 'Eggs', 'Soy'],
  'Blueberry muffin': ['Gluten', 'Dairy', 'Eggs'],
  'Choc chip cookies': ['Gluten', 'Dairy', 'Eggs', 'Soy'],
}

// "has dairy, eggs", or nothing if there is nothing to add
export function hasText(name) {
  const others = (contains[name] ?? []).filter((allergen) => allergen !== name)
  return others.length > 0 ? `has ${others.join(', ').toLowerCase()}` : ''
}

export function isSafe(name, avoid) {
  return !(contains[name] ?? []).some((allergen) => avoid.includes(allergen))
}