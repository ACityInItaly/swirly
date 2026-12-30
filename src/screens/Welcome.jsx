import { cups } from '../data/cups'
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
        <img className="cup left" src={cups['Latte & Love'].image} alt="" />
        <img className="cup right" src={cups['Iced matcha'].image} alt="" />
        <img className="bean one" src={bean} alt="" />
        <img className="bean two" src={bean} alt="" />
        <img className="bean three" src={bean} alt="" />
      </div>

      <div className="welcome-panel">
        <h2>Order your coffee ahead and skip the queue.</h2>
        <button className="main-button" onClick={onStart}>
          Start an order
        </button>
      </div>
    </main>
  )
}