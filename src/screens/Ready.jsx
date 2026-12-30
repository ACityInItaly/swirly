import { cups } from '../data/cups'
import { pastries } from '../data/pastries'
import box from '../assets/box/closed.webp'
import './Ready.css'

export default function Ready({ bag, pastryCount, boxes, orderNumber, onDone }) {
  const chosenPastries = pastries.filter((pastry) => pastryCount[pastry.name] > 0)

  // One line of text for the whole order: "2 Mocha, 1 Meat pie"
  const order = [
    ...bag.map((item) => `${item.quantity} ${item.drink.name}`),
    ...chosenPastries.map((pastry) => `${pastryCount[pastry.name]} ${pastry.name}`),
  ].join(', ')

  // A small order fits in one row. A big one gets cups behind, boxes in front.
  const isSmall = bag.length + boxes.length <= 2

  let title = 'Your order is ready'
  if (bag.length === 1) title = bag[0].drink.type === 'Hot' ? 'Hot off the bar' : 'Iced and ready'

  return (
    <main className="ready">
      <div className={isSmall ? 'tray one-row' : 'tray'}>
        <div className="tray-cups">
          {bag.map((item) => (
            <img key={item.id} src={cups[item.drink.name].image} alt="" />
          ))}
        </div>
        <div className="tray-pastries">
          {boxes.map((pieces, index) => (
            <img key={index} src={box} alt="" />
          ))}
        </div>
      </div>

      <div className="ready-panel">
        <h1>{title}</h1>
        <p>{order}</p>
        <p className="quiet">Waiting for you at Swirly, Yaba.</p>

        <div className="number row">
          <span>Show this number at the counter</span>
          <strong>{orderNumber}</strong>
        </div>

        <button className="main-button" onClick={onDone}>
          Back to menu
        </button>
      </div>
    </main>
  )
}