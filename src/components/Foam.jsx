// Draws a design in white, the way it will look on the drink.
// The points go from -1 to 1, and up is a bigger number, so y has to be flipped for the screen.
export default function Foam({ lines }) {
  return (
    <svg className="foam" viewBox="-1 -1 2 2" aria-hidden="true">
      {lines.map(({ w, path }, index) => (
        <polyline
          key={index}
          points={path.map(([x, y]) => `${x},${-y}`).join(' ')}
          strokeWidth={w * 2}
        />
      ))}
    </svg>
  )
}