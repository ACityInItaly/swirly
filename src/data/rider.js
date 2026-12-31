import face from '../assets/rider.webp'

export const rider = {
  name: 'Tunde',
  bike: 'Blue bike,',
  plate: 'YAB 204 SW',
  phone: '0000000000', // not a real number, so nobody gets a stranger's call
  image: face,
}

// The ride is sped up so you can watch it. 1 is real life, 20 is twenty times faster.
const speed = 20

// How far along the rider is, from 0 to 1. leftAt is when they left the shop.
export function ridden({ leftAt, ride }, now) {
  return Math.min(1, ((now - leftAt) * speed) / (ride * 60000))
}

export function minutesLeft(order, now) {
  return Math.ceil(order.ride * (1 - ridden(order, now)))
}

// Four numbers the rider asks for, so the order goes to the right person
export function newCode() {
  return String(1000 + Math.floor(Math.random() * 9000))
}

export function rightNow() {
  return Date.now()
}