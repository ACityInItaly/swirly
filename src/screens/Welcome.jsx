import latte from '../assets/cups/latte-and-love.webp'
import matcha from '../assets/cups/matcha-and-meadow.webp'
import bean from '../assets/bean.webp'
import './Welcome.css'

export default function Welcome({ onStart }) {
  return (
    <main className="welcome">
      <h1>
        Swirly
        <br />
        coffee
      </h1>

      <div className="cups">
        <img className="cup left" src={latte} alt="" />
        <img className="cup right" src={matcha} alt="" />
        <img className="bean one" src={bean} alt="" />
        <img className="bean two" src={bean} alt="" />
        <img className="bean three" src={bean} alt="" />
      </div>

      <div className="welcome-panel">
        <h2>Skip the queue, or get your coffee delivered.</h2>
        <button className="main-button" onClick={onStart}>
          Start an order
        </button>
      </div>
    </main>
  )
}