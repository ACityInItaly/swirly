// art.js: the designs people can have poured on top of a hot drink.
// Each one is a list of lines. A line has a thickness (w) and the points it goes through.
// Points go from -1 to 1: left to right, then bottom to top. The middle is 0, 0.

const round = (n) => Math.round(n * 1000) / 1000
const along = (count, at) => Array.from({ length: count + 1 }, (_, i) => at(i / count).map(round))
const { sin, cos, PI } = Math

const heart = (size, y) =>
  along(40, (t) => {
    const a = t * 2 * PI
    return [size * sin(a) ** 3, y + (size / 16) * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a))]
  })
const arc = (x, y, wide, high, from, to) => along(18, (t) => { const a = (from + (to - from) * t) * PI; return [x + wide * cos(a), y + high * sin(a)] })

export const shapes = {
  Swirl: [{ w: 0.12, path: along(150, (t) => [t * 0.92 * cos(0.6 + t * 4.7 * PI), t * 0.92 * sin(0.6 + t * 4.7 * PI)]) }],
  Heart: [0.66, 0.44, 0.22].map((size) => ({ w: 0.13, path: heart(size, 0.02) })),
  Leaf: [
    ...[0, 1, 2, 3, 4, 5, 6].map((i) => {
      const wide = [0.62, 0.66, 0.62, 0.54, 0.43, 0.3, 0.16][i], y = -0.52 + i * 0.2
      return { w: 0.062, path: along(20, (t) => { const x = (t * 2 - 1) * wide; return [i % 2 ? -x : x, y + 0.26 * Math.abs(t * 2 - 1) ** 0.75] }) }
    }),
    { w: 0.04, path: [[0, 0.86], [0, -0.84]] },
  ],
  Tulip: [
    ...[0.27, 0.12].map((size) => ({ w: 0.12, path: heart(size, 0.46) })),
    { w: 0.1, path: arc(0, 0.42, 0.52, 0.52, 1.02, 1.98) },
    { w: 0.1, path: arc(0, 0.4, 0.76, 0.86, 1.06, 1.94) },
    { w: 0.055, path: [[0, -0.44], [0, -0.88]] },
  ],
  Flower: [0, 1, 2, 3, 4].flatMap((i) => {
    const a = (0.5 + i * 0.4) * PI, x = 0.5 * cos(a), y = 0.5 * sin(a)
    return [{ w: 0.15, path: along(20, (t) => [x + 0.13 * cos(a + PI + t * 2 * PI), y + 0.13 * sin(a + PI + t * 2 * PI)]) }]
  }),
  Star: [{ w: 0.085, path: Array.from({ length: 11 }, (_, i) => { const a = (0.5 + i / 5) * PI, r = i % 2 ? 0.34 : 0.8; return [round(r * cos(a)), round(r * sin(a))] }) }],
  Smile: [
    { w: 0.1, path: arc(-0.3, 0.3, 0.02, 0.09, 0, 2) },
    { w: 0.1, path: arc(0.3, 0.3, 0.02, 0.09, 0, 2) },
    { w: 0.085, path: arc(0, 0.02, 0.56, 0.56, 1.1, 1.9) },
  ],
}

// art is the name of a design, or the lines someone drew themselves
export const linesOf = (art) => (Array.isArray(art) ? art : (shapes[art] ?? shapes.Swirl))
