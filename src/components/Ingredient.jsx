import { useState } from 'react'
import { hasText } from '../data/allergens'
import { isNothing, nameOf } from '../data/options'
import Choice from './Choice'
import './Ingredient.css'

// One line in a recipe, with a way to change it or take it out
export default function Ingredient({
  drink,
  group,
  value,
  avoid,
  swappedFrom,
  isGift,
  canRemove,
  onChange,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const isOut = isNothing(value)

  function pick(option) {
    onChange(option)
    // Stay open for toppings, so they can pick another
    if (!group.many) setIsOpen(false)
  }

  return (
    <div className={isOut ? 'ingredient out' : 'ingredient'}>
      <div className="row">
        <div>
          <strong>{nameOf(drink, group.name, value)}</strong>
          {swappedFrom ? (
            <small className="swapped">
              {group.many ? 'Without' : 'Instead of'} {swappedFrom.toLowerCase()}, to keep{' '}
              {isGift ? 'them' : 'you'} safe
            </small>
          ) : (
            hasText(value) && <small>{hasText(value)}</small>
          )}
        </div>
        <div className="ingredient-buttons">
          <button onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen}>
            {isOpen ? 'Done' : isOut ? 'Add' : 'Change'}
          </button>
          {!isOut && canRemove && <button onClick={() => onChange('None')}>Remove</button>}
        </div>
      </div>

      {isOpen && (
        <Choice
          title={group.many && 'Pick as many as you like'}
          options={group.options.filter((option) => option !== 'None')}
          value={value}
          avoid={avoid}
          onChange={pick}
        />
      )}
    </div>
  )
}