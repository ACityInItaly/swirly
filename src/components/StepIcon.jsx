// Small line drawings, one for each kind of step. They take the colour of the text around them.
const shapes = {
  cup: 'M6 4h12l-1.6 16H7.6zM6.6 9h10.8',
    art: 'M12 20C5 15 3 11 3 8a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3-2 7-9 12z',
  bottle: 'M10 3h4v4l2.5 3.5V21h-9V10.5L10 7zM7.5 14h9',
  ice: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
  bean: 'M17 7c3 3 2.5 7.5-.5 10.5S9 20 6 17s-2.5-7.5.5-10.5S14 4 17 7zM17 7c0 5-10 5-11 10',
  leaf: 'M5 19C4 10 9 4 20 4c0 11-6 16-15 15zM5 19c2-5 5-8 9-10',
  jug: 'M4 5h12l1 15H6L6 9zM16.3 9H19a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2.2',
  drop: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',
  shaker: 'M8 9h8l1 12H7zM8.5 9V6h7v3M9.5 2.5v.5M12 2.5v.5M14.5 2.5v.5',
  cream:
    'M5 20h14c2-3 0-6-3-6 1-3-1-4.5-3-5 0-2-.5-4-1.5-6-1 3-3 4-2.5 7-2 .5-3 2-2 4-3 0-4 3-2 6z',
  jar: 'M8 3h8v3l2 2.5V21H6V8.5L8 6zM8 6h8M6 13h12',
  lid: 'M3 19h18v-3H3zM5 16l1-6h12l1 6M10 10V7h4v3',
}

export default function StepIcon({ name }) {
  return (
    <svg className="step-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={shapes[name]} />
    </svg>
  )
}