import { useState } from 'react'
import { clock, quote } from '../data/delivery'
import { account, isDemo, pay, payments } from '../data/payment'
import { pastries } from '../data/pastries'
import { bagTotal, itemPrice, naira } from '../data/prices'
import back from '../assets/back.svg'
import house from '../map/house.webp'
import shopPicture from '../assets/shop.webp'
import './Pay.css'

export default function Pay({ bag, pastryCount, place, pickup, onBack, onPaid }) {
  const [method, setMethod] = useState(payments[0].name)
  // 'choosing', then 'sending' for a bank transfer, then 'checking', then 'paid'
  const [step, setStep] = useState('choosing')
  const [isCopied, setIsCopied] = useState(false)

  const { total, discount } = bagTotal(bag, pastryCount)
  const trip = place ? quote(place.metres) : null
  const toPay = total + (trip?.fee ?? 0)
  const isCash = method === 'Cash'

  // Nobody should have to pay the rider for their own gift
  const hasGift = bag.some((item) => item.gift)
  const options = payments.filter(({ name }) => name !== 'Cash' || !(place && hasGift))

  async function check() {
    setStep('checking')
    await pay()
    setStep('paid')
    setTimeout(() => onPaid(method, toPay), 1100)
  }

  function next() {
    if (isCash) onPaid(method, toPay)
    else if (method === 'Bank transfer') setStep('sending')
    else check()
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(account.number)
      setIsCopied(true)
    } catch {
      // Some browsers don't allow it, and the number is right there to read
    }
  }

  if (step === 'checking' || step === 'paid') {
    return (
      <main className={`checking ${step}`} role="status">
        <div className="filling">
          <svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 20q25-22 50 0t50 0 50 0 50 0V40H0z" />
          </svg>
          <svg className="tick" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </div>
        <h1>{step === 'paid' ? 'Paid' : 'Checking with your bank'}</h1>
        <p>{step === 'paid' ? 'Now for the fun part.' : naira(toPay)}</p>
      </main>
    )
  }

  if (step === 'sending') {
    return (
      <main className="pay">
        <header>
          <button className="round-button" onClick={() => setStep('choosing')}>
            <img src={back} alt="Back" />
          </button>
          <h1>Send {naira(toPay)}</h1>
        </header>

        <div className="account">
          <p>{account.bank}</p>
          <strong>{account.number}</strong>
          <p>{account.name}</p>
          <button onClick={copy}>{isCopied ? 'Copied' : 'Copy the number'}</button>
        </div>
        {isDemo && (
          <p className="demo">This is a demo and the account isn’t real, so don’t send anything.</p>
        )}

        <div className="bottom-bar">
          <button className="main-button" onClick={check}>
            I’ve sent it
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="pay">
      <header>
        <button className="round-button" onClick={onBack}>
          <img src={back} alt="Back" />
        </button>
        <h1>Payment</h1>
      </header>

      <button className="going-to" onClick={onBack}>
        <img src={place ? house : shopPicture} alt="" />
        <span>
          <strong>
            {place ? `${place.house}, ${place.street ?? place.area}` : 'Swirly, Yaba'}
          </strong>
          {place
            ? `Arrives about ${clock(trip.minutes)}`
            : `Pick up about ${clock(pickup.minutes)}`}
        </span>
        <strong>Change</strong>
      </button>

      <div className="payments" role="radiogroup" aria-label="How do you want to pay?">
        {options.map(({ name, note, image }) => (
          <button
            key={name}
            role="radio"
            aria-checked={name === method}
            onClick={() => setMethod(name)}
          >
            <img src={image} alt="" />
            <span>
              <strong>{name}</strong>
              {name === 'Cash' && place ? 'Give it to the rider' : note}
            </span>
          </button>
        ))}
      </div>

      <div className="receipt">
        {bag.map((item) => (
          <p key={item.id} className="row">
            <span>
              {item.quantity} {item.drink.name}
              {item.gift && ` and ${item.gift.pastry.toLowerCase()}`}
            </span>
            <span>{naira(itemPrice(item) * item.quantity)}</span>
          </p>
        ))}
        {pastries
          .filter((pastry) => pastryCount[pastry.name] > 0)
          .map((pastry) => (
            <p key={pastry.name} className="row">
              <span>
                {pastryCount[pastry.name]} {pastry.name}
              </span>
              <span>{naira(pastry.price * pastryCount[pastry.name])}</span>
            </p>
          ))}
        {discount > 0 && (
          <p className="row saving">
            <span>20% off one brew</span>
            <span>−{naira(discount)}</span>
          </p>
        )}
        {trip && (
          <p className="row">
            <span>Delivery</span>
            <span>{naira(trip.fee)}</span>
          </p>
        )}
        <p className="row receipt-total">
          <span>Total</span>
          <strong>{naira(toPay)}</strong>
        </p>
      </div>

      <div className="bottom-bar">
        {isDemo && <p className="demo">This is a demo, so no money moves.</p>}
        <button className="main-button" onClick={next}>
          {isCash ? 'Place order' : `Pay ${naira(toPay)}`}
        </button>
      </div>
    </main>
  )
}