import { useState } from 'react'
import { hasText } from '../data/allergens'
import { nameOf } from '../data/options'
import Choice from './Choice'
import './Ingredient.css'

// One line in a recipe, with a way to change it or take it out
export default function Ingredient({ drink, group, value, avoid, swappedFrom, canRemove, onChange }) {
  const [isOpen, setIsOpen] = useState(false)
  const isOut = value === 'None'

  function pick(option) {
    onChange(option)
    setIsOpen(false)
  }

  return (
    <div className={isOut ? 'ingredient out' : 'ingredient'}>
      <div className="row">
        <div>
          <strong>{nameOf(drink, group.name, value)}</strong>
          {swappedFrom ? (
            <small className="swapped">Instead of {swappedFrom.toLowerCase()}, to keep you safe</small>
          ) : (
            hasText(value) && <small>{hasText(value)}</small>
          )}
        </div>
        <div className="ingredient-buttons">
          <button onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen}>
            {isOut ? 'Add' : 'Change'}
          </button>
          {!isOut && canRemove && <button onClick={() => pick('None')}>Remove</button>}
        </div>
      </div>

      {isOpen && (
        <Choice
          options={group.options.filter((option) => option !== 'None')}
          value={value}
          avoid={avoid}
          onChange={pick}
        />
      )}
    </div>
  )
}