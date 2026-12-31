import { useEffect, useState } from 'react'
import { takePicture } from '../pour/pour'
import { clock } from '../data/delivery'
import { labelOf } from '../data/options'
import './GiftCard.css'

// The card you send to someone, with a photo of their drink
export default function GiftCard({ item, order }) {
  const { gift, drink } = item
  const [photo, setPhoto] = useState(null)
  const [isCopied, setIsCopied] = useState(false)

  // This photo has the lid off, so they can see the art you picked
  useEffect(() => {
    let open = true
    takePicture({ ...item, label: labelOf(item), open: true }).then((picture) => {
      if (open) setPhoto(picture)
    })
    return () => {
      open = false
    }
  }, [item])

  const text = [
    `Hi ${gift.to}! ${gift.from} got you something from Swirly.`,
    `${drink.name}, ${gift.pastry ? `with ${gift.pastry.toLowerCase()} on the side` : 'made just for you'}.`,
    gift.note && `"${gift.note}"`,
    order.place
      ? `It’s on its way to you now. Give the rider this code: ${order.code}.`
      : `${order.readyAt ? `It’s ready at ${clock(0, order.readyAt)}. ` : ''}Show number ${order.number} at the counter in Yaba.`,
  ]
    .filter(Boolean)    
    .join(' ')
  

  async function send() {
    const picture = await fetch(photo).then((answer) => answer.blob())
    const files = [new File([picture], 'your-swirly.png', { type: picture.type })]

    try {
      // Phones open their own share menu. If there isn't one, copy the words instead.
      if (navigator.canShare?.({ files })) await navigator.share({ files, text })
      else if (navigator.share) await navigator.share({ text })
      else {
        await navigator.clipboard.writeText(text)
        setIsCopied(true)
      }
    } catch {
      // They closed the share menu, so there's nothing to do
    }
  }

  return (
    <div className="gift-card">
      {photo && <img src={photo} alt="" />}
      <p>
        <strong>For {gift.to}</strong>
        {gift.note && <span>“{gift.note}”</span>}
        From {gift.from}
      </p>
      <button onClick={send} disabled={!photo}>
        {isCopied ? 'Copied' : 'Send it'}
      </button>
    </div>
  )
}