import { useEffect, useRef, useState } from 'react'
import { createCup } from '../pour/pour'
import { isSafe } from '../data/allergens'
import { canHaveArt, groups, safeUsual, toggle } from '../data/options'
import { drinkPrice, itemPrice, naira } from '../data/prices'
import ArtPicker from '../components/ArtPicker'
import Choice from '../components/Choice'
import Ingredient from '../components/Ingredient'
import Quantity from '../components/Quantity'
import back from '../assets/back.svg'
import './Customise.css'

const [sizeGroup, ...ingredientGroups] = groups

// If it's a gift, `gift` says who it's for (that comes in lesson 21)
export default function Customise({ drink, avoid, gift, isDrawing, setIsDrawing, onBack, onAdd }) {
  const isRecipe = drink.kind === 'recipe'
  const usual = safeUsual(drink, avoid)

  // A recipe starts with everything in it. A plain drink starts with an empty glass.
  const [choices, setChoices] = useState(isRecipe ? usual : { size: usual.size })
  const [quantity, setQuantity] = useState(1)
  const canvas = useRef(null)
  const cup = useRef(null)

  const order = { ...usual, ...choices }
  if (!canHaveArt(drink, order)) delete order.art

  const isDone = groups.every((group) => choices[group.name])
  const needsMilk = !choices.milk

  useEffect(() => {
    const start = safeUsual(drink, avoid)
    cup.current = createCup(canvas.current, { drink, choices: { size: start.size } })
    if (drink.kind === 'recipe') cup.current.change(start)
    return () => cup.current.stop()
  }, [drink, avoid])

  function update(updated) {
    setChoices(updated)
    cup.current.change(updated)
  }

  function choose(picked, option) {
    const { name, many } = picked
    const updated = { ...choices }

    // If they skipped a step above this one, make that step the usual way
    for (const group of groups) {
      if (group.name === name) break
      if (!updated[group.name]) updated[group.name] = usual[group.name]
    }

    updated[name] = many ? toggle(picked, updated[name] ?? [], option) : option
    update(updated)
  }

  // Someone can leave out the coffee or the milk, but not both
  function canRemove(name) {
    if (name === 'strength') return choices.milk !== 'None'
    if (name === 'milk') return choices.strength !== 'None'
    return true
  }

  // If an allergy changed the recipe, say what was swapped or left out
  function swappedFrom(name) {
    const unsafe = [drink.usual[name]].flat().filter((part) => !isSafe(part, avoid))
    const isUntouched = String(choices[name]) === String(usual[name])
    return isUntouched && unsafe.length > 0 ? unsafe.join(' or ') : null
  }

  return (
    <main className="customise" style={{ background: drink.color }}>
      <div className="picture">
        <button className="round-button" onClick={onBack}>
          <img src={back} alt="Back" />
        </button>
        <canvas ref={canvas} />
      </div>

      <div className="panel">
        <h1>{drink.name}</h1>
        <p className="quiet">{gift ? `A gift for ${gift.to}` : drink.note}</p>

        <Choice
          title={sizeGroup.title}
          options={sizeGroup.options}
          value={choices.size}
          onChange={(option) => choose(sizeGroup, option)}
        />

        {isRecipe ? (
          <div>
            <h3 className="choice-title">What's in it</h3>
            {ingredientGroups.map((group) => (
              <Ingredient
                key={group.name}
                drink={drink}
                group={group}
                value={choices[group.name]}
                avoid={avoid}
                swappedFrom={swappedFrom(group.name)}
                isGift={Boolean(gift)}
                canRemove={canRemove(group.name)}
                onChange={(option) => choose(group, option)}
              />
            ))}
          </div>
        ) : (
          ingredientGroups.map((group) => (
            <Choice
              key={group.name}
              title={group.title}
              options={group.options}
              value={choices[group.name]}
              avoid={avoid}
              disabled={needsMilk && group.name === 'topping'}
              onChange={(option) => choose(group, option)}
            />
          ))
        )}

        {canHaveArt(drink, choices) && (
          <ArtPicker
            value={choices.art}
            isDrawing={isDrawing}
            setIsDrawing={setIsDrawing}
            onChange={(art) => update({ ...choices, art })}
          />        )}
      </div>

      <div className="bottom-bar how-many">
        {isDone ? (
          <>
            {!gift && (
              <Quantity
                value={quantity}
                onChange={(amount) => setQuantity(Math.max(1, quantity + amount))}
              />
            )}
            <button className="main-button row" onClick={() => onAdd(order, quantity)}>
              <span>{gift ? 'Add gift to bag' : 'Add to bag'}</span>
              <span>{naira(itemPrice({ drink, choices: order, gift }) * quantity)}</span>
            </button>
          </>
        ) : (
          <button className="main-button row" onClick={() => update(order)} disabled={needsMilk}>
            <span>{needsMilk ? 'Pick your milk first' : 'Finish it the usual way'}</span>
            <span>{naira(needsMilk ? drink.price : drinkPrice(drink, order))}</span>
          </button>
        )}
      </div>
    </main>
  )
}