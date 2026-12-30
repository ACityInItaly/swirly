import card from '../assets/pay/card.webp'
import phone from '../assets/pay/phone.webp'
import cash from '../assets/pay/cash.webp'

// While this is true, the app says so on the payment screen and no money moves
export const isDemo = true

export const payments = [
  { name: 'Card', note: 'Visa, Mastercard or Verve', image: card },
  { name: 'Bank transfer', note: 'From any bank app', image: phone },
  { name: 'Cash', note: 'When you get your order', image: cash },
]

// A pretend account, so nobody can send real money to it by mistake
export const account = { bank: 'Swirly Demo Bank', number: '0000000000', name: 'Swirly Coffee' }

// Pretends to check with the bank.
// The real version asks your own server, and your server asks Paystack or Flutterwave.
// Card numbers never go through your code. People type them into the payment company's page.
export function pay() {
  return new Promise((done) => setTimeout(done, 2600))
}