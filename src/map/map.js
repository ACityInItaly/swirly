// map.js: draws the streets around Yaba in Swirly's colours, and finds the way through them.
//
//   const map = createMap(canvas, { top: 80, bottom: 300, onTouch, onSettle })
//        top and bottom say how much of the screen is covered, so the middle is the part you can see
//        onTouch()        someone started moving the map
//        onSettle(place)  it stopped, and this place is in the middle
//
//   map.look(place, zoom, seconds)     glide over to a place
//   map.fit([place, place], seconds)   zoom so all of them can be seen
//   map.show({ home, route })          put the house and the way there on the map
//   map.ride(0.4)                      put the rider 40% of the way along the route
//   map.follow()                       keep the rider in the middle until someone moves the map
//   map.cover({ top, bottom })         the covered part of the screen changed size
//   map.centre()                       the place in the middle right now
//   map.stop()                         call this when the screen closes
//
//   findRoute(place)      the quickest way there from the shop: { path, metres }, or null
//   describePlace(place)  the nearest street and area: { street, area, landmark }
//   searchPlaces('ako')   streets and areas with that in their name
//   isWater(place)        true for the lagoon
//   fromGps(lat, lon)     turns a phone's location into a place, or null if it's off the map
//
// A place is just { x, y }. The streets are real. They come from OpenStreetMap, which is free
// to use as long as its name is shown, so please leave the little credit on the map.

import data from './lagos'
import shopPicture from './shop.webp'
import housePicture from './house.webp'
import riderPicture from './rider.webp'
import danfoPicture from './danfo.webp'
import palmPicture from './palm.webp'
import canoePicture from './canoe.webp'

export const shop = data.shop

const TILT = 0.72 // how much the map leans back
const colors = { land: '#f4e9d3', edge: '#cfae78', grass: '#d5dfa8', water: '#b7c7f1', ripple: '#c9d6f6', side: '#fffdf8', sideEdge: '#e0cfac', main: '#f6d08c', mainEdge: '#d9a55c', name: '#5e3a26', halo: '#f4e9d3', route: '#2746b4' }
const widths = [6.5, 11, 14]

/* ----- unpacking the streets ----- */
function unpack(text) {
  const points = []
  let at = 0, x = 0, y = 0
  const next = () => {
    let value = 0, shift = 0, code
    do { code = text.charCodeAt(at++) - 63; value |= (code & 31) << shift; shift += 5 } while (code >= 32)
    return value & 1 ? ~(value >> 1) : value >> 1
  }
  while (at < text.length) { x += next(); y += next(); points.push([x, y]) }
  return points
}
const lines = (text) => text.split(' ').map(unpack)
const trace = (path, points, closed) => { points.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y))); if (closed) path.closePath() }
const roads = data.roads.flatMap((text, size) => lines(text).map((points) => ({ points, size })))
const shape = (text) => { const path = new Path2D(); for (const points of lines(text)) trace(path, points, true); return path }
const water = shape(data.water), grass = shape(data.green), trees = unpack(data.trees).map(([x, y]) => ({ x, y }))
const canoes = [[2430, 2270], [2560, 2050], [2260, 1080], [2700, 1420], [2480, 2620]].map(([x, y], i) => ({ x, y, i }))

/* ----- every corner, and the roads that meet there ----- */
const corners = new Map()
const corner = ([x, y]) => { const key = `${x},${y}`; if (!corners.has(key)) corners.set(key, { key, x, y, roads: [], cost: Infinity, from: null }); return corners.get(key) }
const between = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])
const TILE = 400, tiles = new Map(), tileOf = (x, y) => `${Math.floor(x / TILE)},${Math.floor(y / TILE)}`
for (const road of roads) {
  const { points } = road
  road.long = points.slice(1).reduce((sum, p, i) => sum + between(points[i], p), 0)
  road.a = corner(points[0]); road.b = corner(points.at(-1))
  road.a.roads.push(road); road.b.roads.push(road)
  // side streets are kept in squares, so only the ones on screen get drawn
  const seen = new Set()
  points.forEach((p, i) => {
    if (i) { const q = points[i - 1], n = Math.ceil(between(p, q) / TILE) + 1; for (let k = 0; k <= n; k++) seen.add(tileOf(q[0] + ((p[0] - q[0]) * k) / n, q[1] + ((p[1] - q[1]) * k) / n)) }
  })
  for (const key of seen) { if (!tiles.has(key)) tiles.set(key, { roads: [], path: new Path2D() }); tiles.get(key).roads.push(road) }
  if (!road.size) trace(tiles.get(tileOf(...points[0])).path, points)
}
const mains = [1, 2].map((size) => { const path = new Path2D(); for (const road of roads) if (road.size === size) trace(path, road.points); return path })

// the closest point on any road
function nearestRoad({ x, y }, only) {
  let best = null
  for (let ring = 0; ring < 4 && !best; ring++)
    for (let i = -ring - 1; i <= ring + 1; i++) for (let j = -ring - 1; j <= ring + 1; j++)
      for (const road of tiles.get(tileOf(x + i * TILE, y + j * TILE))?.roads ?? []) {
        if (only && !only(road)) continue
        for (let n = 1; n < road.points.length; n++) {
          const [a, b] = [road.points[n - 1], road.points[n]], dx = b[0] - a[0], dy = b[1] - a[1]
          const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))), px = a[0] + dx * t, py = a[1] + dy * t, far = Math.hypot(px - x, py - y)
          if (!best || far < best.far) best = { road, n, x: px, y: py, far, angle: Math.atan2(dy, dx) }
        }
      }
  return best
}
// how far along its road a point is, from the start
const along = ({ road, n, x, y }) => road.points.slice(1, n).reduce((sum, p, i) => sum + between(road.points[i], p), 0) + between(road.points[n - 1], [x, y])

// the point that's this far along a road
function pointOn({ points }, far) {
  for (let i = 1; i < points.length; i++) {
    const step = between(points[i - 1], points[i])
    if (far <= step || i === points.length - 1) { const t = Math.max(0, Math.min(1, far / (step || 1))); return [points[i - 1][0] + (points[i][0] - points[i - 1][0]) * t, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * t] }
    far -= step
  }
}

/* ----- the quickest way from the shop to everywhere, worked out once ----- */
const slow = [1.35, 1.05, 1] // side streets take longer
const door = nearestRoad(shop, (road) => road.a.roads.length > 1 && road.b.roads.length > 1)
{
  // a heap: the corner that's quickest to reach is always on top
  const heap = [], swap = (i, j) => { [heap[i], heap[j]] = [heap[j], heap[i]] }
  const push = (item) => { heap.push(item); for (let i = heap.length - 1; i && heap[i].cost < heap[(i - 1) >> 1].cost; i = (i - 1) >> 1) swap(i, (i - 1) >> 1) }
  const pop = () => {
    const top = heap[0], last = heap.pop()
    if (heap.length) { heap[0] = last; for (let i = 0; ;) { let low = i; for (const k of [2 * i + 1, 2 * i + 2]) if (k < heap.length && heap[k].cost < heap[low].cost) low = k; if (low === i) break; swap(i, low); i = low } }
    return top
  }
  const start = along(door), k = slow[door.road.size]
  Object.assign(door.road.a, { cost: start * k, from: null }); push({ at: door.road.a, cost: start * k })
  Object.assign(door.road.b, { cost: (door.road.long - start) * k, from: null }); push({ at: door.road.b, cost: (door.road.long - start) * k })
  while (heap.length) {
    const { at, cost } = pop(); if (cost > at.cost) continue
    for (const road of at.roads) {
      const next = road.a === at ? road.b : road.a, total = cost + road.long * slow[road.size]
      if (total < next.cost) { next.cost = total; next.from = { road, corner: at }; push({ at: next, cost: total }) }
    }
  }
}

export function findRoute(place) {
  const end = nearestRoad(place, (road) => road.a.cost < Infinity); if (!end || end.far > 130) return null
  const far = along(end), { road } = end, viaA = road.a.cost + far * slow[road.size], viaB = road.b.cost + (road.long - far) * slow[road.size]
  let path
  if (road === door.road) {
    const [low, high] = along(door) < far ? [door, end] : [end, door]
    path = [[low.x, low.y], ...road.points.slice(low.n, high.n), [high.x, high.y]]; if (low === end) path.reverse()
  } else {
    path = [[end.x, end.y], ...(viaA < viaB ? road.points.slice(0, end.n).reverse() : road.points.slice(end.n))]
    let at = viaA < viaB ? road.a : road.b
    while (at.from) { const { road: step, corner: back } = at.from; path.push(...(step.a === back ? step.points.toReversed() : step.points).slice(1)); at = back }
    path.push(...(at === door.road.a ? door.road.points.slice(0, door.n).reverse() : door.road.points.slice(door.n)).slice(1), [door.x, door.y]); path.reverse()
  }
  path = path.filter((p, i) => !i || between(p, path[i - 1]) > 0.5)
  return { path, metres: path.slice(1).reduce((sum, p, i) => sum + between(path[i], p), 0) * data.metres }
}

/* ----- names ----- */
const places = data.places.map(([name, kind, x, y]) => ({ name, kind, x, y }))
for (const place of places) {
  if (place.kind !== 'main' && place.kind !== 'street') continue
  // a street's name sits on the street and leans the way it does
  const on = nearestRoad(place, (road) => (place.kind === 'main' ? road.size > 0 : road.long > 20)); if (!on || on.far > 34) continue
  const far = along(on), a = pointOn(on.road, far - 32), b = pointOn(on.road, far + 32)
  Object.assign(place, { x: on.x, y: on.y, lean: Math.atan((Math.tan(Math.atan2(b[1] - a[1], b[0] - a[0]))) * TILT) })
}
const closest = (place, kinds) => places.reduce((best, p) => { if (!kinds.includes(p.kind)) return best; const far = Math.hypot(p.x - place.x, p.y - place.y); return far < best.far ? { ...p, far } : best }, { far: Infinity })

export function describePlace(place) {
  const street = closest(place, ['street', 'main']), landmark = closest(place, ['landmark'])
  return { street: street.far < 170 ? street.name : null, area: closest(place, ['area']).name, landmark: landmark.far < 60 ? landmark.name : null }
}

export function searchPlaces(text) {
  const words = text.trim().toLowerCase(); if (!words) return []
  const found = new Map()
  for (const p of places) {
    const area = p.kind === 'area' ? 'Lagos' : describePlace(p).area, at = p.name.toLowerCase().indexOf(words), key = p.name + area
    if (at >= 0 && !found.has(key)) found.set(key, { name: p.name, area, x: p.x, y: p.y, order: (at ? 2 : 0) + (p.kind === 'area' ? 0 : 1) })
  }
  return [...found.values()].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name)).slice(0, 6)
}

const pencil = document.createElement('canvas').getContext('2d')
export const isWater = ({ x, y }) => pencil.isPointInPath(water, x, y, 'evenodd')

export function fromGps(lat, lon) {
  const world = 2 ** 24, up = Math.asinh(Math.tan((lat * Math.PI) / 180)), x = ((lon + 180) / 360) * world - data.left, y = ((1 - up / Math.PI) / 2) * world - data.top
  return x > 0 && y > 0 && x < data.width && y < data.height ? { x, y } : null
}

/* ----- pictures ----- */
// how wide each one is on screen, how many directions it has, and where its feet are
const pictures = {
  shop: { src: shopPicture, wide: 118, ways: 1, foot: 0.76 }, house: { src: housePicture, wide: 84, ways: 1, foot: 0.74 }, rider: { src: riderPicture, wide: 84, ways: 24, foot: 0.72 },
  danfo: { src: danfoPicture, wide: 54, ways: 16, foot: 0.64 }, palm: { src: palmPicture, wide: 58, ways: 1, foot: 0.76 }, canoe: { src: canoePicture, wide: 60, ways: 1, foot: 0.58 },
}
for (const p of Object.values(pictures)) { p.image = new Image(); p.image.src = p.src }

const mix = (a, b, t) => a + (b - a) * t, ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)

export function createMap(canvas, { top = 0, bottom = 0, onTouch, onSettle } = {}) {
  const pen = canvas.getContext('2d'), sheet = document.createElement('canvas'), ink = sheet.getContext('2d'), MARGIN = 170
  const cam = { x: shop.x, y: shop.y, z: 0.9 }, calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let w = 0, h = 0, sharp = 1, drawn = null, glide = null, alive = true, timer = 0, last = 0, touched = false, slide = { x: 0, y: 0 }, quiet = 0
  let later = null, shown = { home: null, route: null, lengths: null, whole: 0 }, progress = null, following = false, facing = null
  const limit = (z) => Math.max(0.2, h / data.height / TILT / 1.25, Math.min(2.6, z))
  const middle = () => ({ x: w / 2, y: top + (h - top - bottom) / 2 })
  const toScreen = (x, y) => { const m = middle(); return [(x - cam.x) * cam.z + m.x, (y - cam.y) * cam.z * TILT + m.y] }

  /* the streets are drawn on a bigger sheet, which slides around under the screen */
  function drawSheet() {
    const W = w + MARGIN * 2, H = h + MARGIN * 2, z = cam.z, m = middle()
    if (sheet.width !== Math.round(W * sharp) || sheet.height !== Math.round(H * sharp)) { sheet.width = Math.round(W * sharp); sheet.height = Math.round(H * sharp) }
    drawn = { ...cam, m }
    const flat = () => ink.setTransform(sharp, 0, 0, sharp, 0, 0), lean = (dy = 0) => ink.setTransform(z * sharp, 0, 0, z * TILT * sharp, (m.x + MARGIN - cam.x * z) * sharp, (m.y + MARGIN - cam.y * z * TILT + dy) * sharp)
    flat(); ink.fillStyle = colors.land; ink.fillRect(0, 0, W, H)
    lean(1.5); ink.fillStyle = '#bccb86'; ink.fill(grass, 'evenodd'); lean(); ink.fillStyle = colors.grass; ink.fill(grass, 'evenodd')
    // the land is a little higher than the water, so you see its side
    ink.fillStyle = colors.edge; ink.fill(water, 'evenodd'); ink.save(); ink.clip(water, 'evenodd'); lean(Math.min(9, 3 + 4 * z)); ink.fillStyle = colors.ripple; ink.fill(water, 'evenodd'); lean(Math.min(14, 5 + 6 * z)); ink.fillStyle = colors.water; ink.fill(water, 'evenodd'); ink.restore()

    const x0 = cam.x - (m.x + MARGIN) / z, x1 = x0 + W / z, y0 = cam.y - (m.y + MARGIN) / z / TILT, y1 = y0 + H / z / TILT, near = []
    for (let i = Math.floor(x0 / TILE) - 1; i <= x1 / TILE + 1; i++) for (let j = Math.floor(y0 / TILE) - 1; j <= y1 / TILE + 1; j++) { const tile = tiles.get(`${i},${j}`); if (tile) near.push(tile.path) }
    ink.lineCap = ink.lineJoin = 'round'
    const wide = (size) => Math.max(widths[size], [1.9, 4, 5][size] / z)
    const stroke = (paths, color, width, dy = 0) => { lean(dy); ink.strokeStyle = color; ink.lineWidth = width; for (const path of paths) ink.stroke(path) }
    if (z > 0.42) stroke(near, colors.sideEdge, wide(0) + 1.6 / z, 1)
    stroke(near, colors.side, wide(0))
    mains.forEach((path, i) => stroke([path], colors.mainEdge, wide(i + 1) + 2.2 / z, 1)); mains.forEach((path, i) => stroke([path], colors.main, wide(i + 1)))

    // past the last street, the map fades away
    lean(); const out = 4000, soft = 150
    for (const [x, y, dx, dy] of [[0, 0, 1, 0], [0, 0, 0, 1], [data.width, data.height, 0, -1]]) {
      const fade = ink.createLinearGradient(x, y, x + dx * soft, y + dy * soft); fade.addColorStop(0, colors.land); fade.addColorStop(1, colors.land + '00'); ink.fillStyle = fade
      if (dx) ink.fillRect(-out, -out, out + soft, data.height + out * 2); else ink.fillRect(-out, dy > 0 ? -out : data.height - soft, data.width + out * 2, out + soft)
    }

    /* names, as long as they don't bump into each other */
    flat(); ink.textAlign = 'center'; ink.textBaseline = 'middle'
    const taken = [], styles = { area: [0.2, '600 15px Fredoka, sans-serif', colors.name], landmark: [0.55, '600 12px Figtree, sans-serif', '#8a5a33'], main: [0.5, '600 11.5px Figtree, sans-serif', '#7a4a1e'], street: [1.05, '500 11px Figtree, sans-serif', '#7b6350'] }
    for (const kind of ['area', 'landmark', 'main', 'street']) {
      const [from, font, color] = styles[kind]; if (z < from) continue
      ink.font = font
      for (const p of places) {
        if (p.kind !== kind || p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) continue
        const x = (p.x - cam.x) * z + m.x + MARGIN, y = (p.y - cam.y) * z * TILT + m.y + MARGIN, half = ink.measureText(p.name).width / 2 + 5, c = Math.abs(Math.cos(p.lean ?? 0)), s = Math.abs(Math.sin(p.lean ?? 0)), bw = half * c + 8 * s, bh = half * s + 9 * c
        if (taken.some((t) => Math.abs(t.x - x) < t.bw + bw && Math.abs(t.y - y) < t.bh + bh)) continue
        taken.push({ x, y, bw, bh })
        ink.save(); ink.translate(x, y); ink.rotate(p.lean ?? 0); ink.lineWidth = 3.5; ink.strokeStyle = kind === 'main' ? colors.main : kind === 'street' ? colors.side : colors.halo; ink.strokeText(p.name, 0, 0); ink.fillStyle = color; ink.fillText(p.name, 0, 0); ink.restore()
      }
    }
  }

  function put(name, x, y, angle = 0, size = 1) {
    const { image, wide, ways, foot } = pictures[name]; if (!image.complete || !image.naturalWidth) return
    const [sx, sy] = toScreen(x, y), big = wide * size * Math.min(1.35, Math.max(0.62, (cam.z / 0.9) ** 0.4)), across = ways > 1 ? 8 : 1, cell = image.naturalWidth / across, tall = image.naturalHeight / Math.ceil(ways / across), high = (big * tall) / cell
    if (sx < -big || sx > w + big || sy < -high || sy > h + high) return
    const way = ((Math.round((-angle / (2 * Math.PI)) * ways) % ways) + ways) % ways
    pen.drawImage(image, (way % across) * cell, Math.floor(way / across) * tall, cell, tall, sx - big / 2, sy - high * foot, big, high)
  }

  /* the route, and where the rider is on it */
  function pointAt(far) {
    const { route, lengths } = shown; let i = 1; while (i < lengths.length - 1 && lengths[i] < far) i++
    const a = route[i - 1], b = route[i], t = Math.max(0, Math.min(1, (far - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1)))
    return { x: mix(a[0], b[0], t), y: mix(a[1], b[1], t), i }
  }
  function drawRoute() {
    const { route, whole } = shown, m = middle(), z = cam.z, far = progress === null ? 0 : whole * progress, at = pointAt(far)
    const line = (points, color, width) => { pen.beginPath(); trace(pen, points); pen.strokeStyle = color; pen.lineWidth = width / z; pen.stroke() }
    pen.save(); pen.transform(z, 0, 0, z * TILT, m.x - cam.x * z, m.y - cam.y * z * TILT); pen.lineCap = pen.lineJoin = 'round'
    const done = [...route.slice(0, at.i), [at.x, at.y]], left = [[at.x, at.y], ...route.slice(at.i)]
    if (progress !== null) { line(done, '#fff', 9); line(done, '#a9b8e8', 5) }
    line(left, '#fff', 11); line(left, colors.route, 6.5); pen.restore()
  }

  /* danfos, going wherever the main roads take them */
  const buses = calm ? [] : Array.from({ length: 46 }, (_, i) => { const list = roads.filter((r) => r.size && r.long > 60), road = list[(i * 37 + 17) % list.length]; return { road, far: road.long * ((i * 0.37) % 1), ahead: i % 2 === 0, speed: 26 + (i % 5) * 4, angle: null } })
  function drive(bus, dt) {
    bus.far += bus.speed * dt
    while (bus.far > bus.road.long) {
      bus.far -= bus.road.long
      const end = bus.ahead ? bus.road.b : bus.road.a, choices = end.roads.filter((r) => r.size && r !== bus.road), next = choices[Math.floor(Math.random() * choices.length)]
      if (!next) { bus.ahead = !bus.ahead; continue }
      bus.road = next; bus.ahead = next.a === end
    }
    const { points } = bus.road, far = bus.ahead ? bus.far : bus.road.long - bus.far; let sum = 0, i = 1
    while (i < points.length - 1 && sum + between(points[i - 1], points[i]) < far) sum += between(points[i - 1], points[i++])
    const a = points[i - 1], b = points[i], t = Math.min(1, (far - sum) / (between(a, b) || 1)), angle = Math.atan2((b[1] - a[1]) * (bus.ahead ? 1 : -1), (b[0] - a[0]) * (bus.ahead ? 1 : -1))
    bus.angle = bus.angle === null ? angle : bus.angle + Math.atan2(Math.sin(angle - bus.angle), Math.cos(angle - bus.angle)) * Math.min(1, dt * 7)
    // they keep to the right
    bus.x = mix(a[0], b[0], t) - Math.sin(bus.angle) * 3.5; bus.y = mix(a[1], b[1], t) + Math.cos(bus.angle) * 3.5
  }

  function paint(time) {
    pen.setTransform(sharp, 0, 0, sharp, 0, 0)
    const m = middle(), k = cam.z / drawn.z, x = m.x - (drawn.m.x + MARGIN) * k + (drawn.x - cam.x) * cam.z, y = m.y - (drawn.m.y + MARGIN) * k + (drawn.y - cam.y) * cam.z * TILT
    pen.fillStyle = colors.land; pen.fillRect(0, 0, w, h); pen.drawImage(sheet, x, y, (w + MARGIN * 2) * k, (h + MARGIN * 2) * k)
    if (shown.route) drawRoute()
    const things = [{ ...shop, name: 'shop' }]
    if (cam.z > 0.5) { for (const t of trees) things.push({ ...t, name: 'palm' }); for (const c of canoes) things.push({ name: 'canoe', x: c.x + (calm ? 0 : Math.sin(time / 9000 + c.i) * 30), y: c.y + (calm ? 0 : Math.sin(time / 900 + c.i) * 0.8) }); for (const b of buses) things.push({ ...b, name: 'danfo' }) }
    if (shown.home) things.push({ ...shown.home, name: 'house' })
    if (progress !== null && shown.route) {
      const at = pointAt(shown.whole * progress), a = pointAt(Math.max(0, shown.whole * progress - 7)), b = pointAt(Math.min(shown.whole, shown.whole * progress + 7)), angle = Math.atan2(b.y - a.y, b.x - a.x)
      facing = facing === null ? angle : facing + Math.atan2(Math.sin(angle - facing), Math.cos(angle - facing)) * 0.14
      things.push({ name: 'rider', x: at.x, y: at.y, angle: facing, on: 1 })
    }
    things.sort((a, b) => (a.on ?? 0) - (b.on ?? 0) || a.y - b.y)
    for (const t of things) if (t.x !== undefined) put(t.name, t.x, t.y, t.angle)
  }

  function loop(time) {
    if (!alive) return
    timer = requestAnimationFrame(loop)
    const dt = Math.min(0.05, (time - last) / 1000 || 0.016); last = time
    const cw = canvas.clientWidth, ch = canvas.clientHeight; if (!cw || !ch) return
    if (cw !== w || ch !== h) { w = cw; h = ch; sharp = Math.min(2, window.devicePixelRatio || 1); canvas.width = w * sharp; canvas.height = h * sharp; drawn = null; later?.(); later = null }
    if (glide) {
      glide.t = Math.min(1, glide.t + dt / glide.seconds); const t = ease(glide.t), { from, to } = glide
      cam.z = from.z * (to.z / from.z) ** t; const part = Math.abs(to.z - from.z) < 0.001 ? t : (1 / from.z - 1 / cam.z) / (1 / from.z - 1 / to.z); cam.x = mix(from.x, to.x, part); cam.y = mix(from.y, to.y, part)
      if (glide.t >= 1) glide = null
    } else if (!fingers.size && (Math.abs(slide.x) > 4 || Math.abs(slide.y) > 4)) {
      // it keeps sliding a little after you let go
      cam.x -= (slide.x * dt) / cam.z; cam.y -= (slide.y * dt) / cam.z / TILT; const slower = Math.exp(-dt * 5); slide.x *= slower; slide.y *= slower
    } else if (following && progress !== null && shown.route) {
      const at = pointAt(shown.whole * progress), k = Math.min(1, dt * 2.2); cam.x += (at.x - cam.x) * k; cam.y += (at.y - cam.y) * k
    }
    cam.x = Math.max(0, Math.min(data.width, cam.x)); cam.y = Math.max(0, Math.min(data.height, cam.y))
    const moving = glide || fingers.size || Math.abs(slide.x) > 4 || Math.abs(slide.y) > 4
    quiet = moving ? 0 : quiet + dt; if (touched && quiet > 0.12) { touched = false; onSettle?.({ x: cam.x, y: cam.y }) }
    const k = drawn ? cam.z / drawn.z : 0, m = middle(), off = drawn ? Math.max(Math.abs((drawn.x - cam.x) * cam.z + m.x - drawn.m.x), Math.abs((drawn.y - cam.y) * cam.z * TILT + m.y - drawn.m.y)) : 0
    if (!drawn || off > MARGIN * 0.9 || k < 0.86 || k > 1.3 || (k !== 1 && !moving && quiet > 0.05)) drawSheet()
    for (const bus of buses) drive(bus, dt)
    paint(time)
  }

  /* ----- fingers ----- */
  const fingers = new Map(); let pinch = null, tapped = 0
  const spot = (event) => { const box = canvas.getBoundingClientRect(); return { x: event.clientX - box.left, y: event.clientY - box.top, time: event.timeStamp } }
  const hold = ({ x, y }) => { const m = middle(); return { x: cam.x + (x - m.x) / cam.z, y: cam.y + (y - m.y) / cam.z / TILT } }
  const keep = (place, { x, y }) => { const m = middle(); cam.x = place.x - (x - m.x) / cam.z; cam.y = place.y - (y - m.y) / cam.z / TILT }
  function touch() { glide = null; following = false; slide = { x: 0, y: 0 }; if (!touched) onTouch?.(); touched = true }
  function down(event) { canvas.setPointerCapture(event.pointerId); const at = spot(event); fingers.set(event.pointerId, at); slide = { x: 0, y: 0 }; glide = null; pinch = null; at.first = { ...at } }
  function move(event) {
    const before = fingers.get(event.pointerId); if (!before) return
    const at = spot(event); at.first = before.first; if (!touched && Math.hypot(at.x - at.first.x, at.y - at.first.y) < 4) return
    touch()
    if (fingers.size === 1) {
      cam.x -= (at.x - before.x) / cam.z; cam.y -= (at.y - before.y) / cam.z / TILT
      const gap = Math.max(8, at.time - before.time) / 1000; slide = { x: (at.x - before.x) / gap, y: (at.y - before.y) / gap }
    }
    fingers.set(event.pointerId, at)
    if (fingers.size === 2) {
      const [a, b] = [...fingers.values()], centre = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, apart = Math.hypot(a.x - b.x, a.y - b.y)
      pinch ??= { apart, z: cam.z, place: hold(centre) }; cam.z = limit((pinch.z * apart) / pinch.apart); keep(pinch.place, centre)
    }
  }
  function up(event) {
    const at = fingers.get(event.pointerId); fingers.delete(event.pointerId); pinch = null; if (!at) return
    if (event.timeStamp - at.time > 60 || fingers.size) slide = { x: 0, y: 0 }
    // two quick taps zoom in
    const still = Math.hypot(spot(event).x - at.first.x, spot(event).y - at.first.y) < 6
    if (still && event.timeStamp - tapped < 320) { const place = hold(at), z = limit(cam.z * 1.9), to = { z }, m = middle(); touch(); to.x = place.x - (at.x - m.x) / z; to.y = place.y - (at.y - m.y) / z / TILT; glide = { from: { ...cam }, to, t: 0, seconds: 0.35 } }
    tapped = still ? event.timeStamp : 0
  }
  function wheel(event) { event.preventDefault(); touch(); const at = spot(event), place = hold(at); cam.z = limit(cam.z * Math.exp(-event.deltaY * 0.0016)); keep(place, at) }
  const listeners = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up, wheel }
  for (const name in listeners) canvas.addEventListener(name, listeners[name], { passive: false })
  canvas.style.touchAction = 'none'
  document.fonts?.load('600 15px Fredoka').then(() => { drawn = null }).catch(() => {})
  timer = requestAnimationFrame(loop)

  function look(place, zoom = cam.z, seconds = 0.9) { following = false; slide = { x: 0, y: 0 }; const to = { x: place.x, y: place.y, z: limit(zoom) }; if (seconds && !calm && w) glide = { from: { ...cam }, to, t: 0, seconds }; else { glide = null; Object.assign(cam, to) } }
  function fit(list, seconds = 0.9) {
    const go = () => {
      const xs = list.map((p) => p.x ?? p[0]), ys = list.map((p) => p.y ?? p[1]), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
      const z = Math.min(1.5, (w - 110) / (x1 - x0 || 1), (h - top - bottom - 130) / ((y1 - y0) * TILT || 1))
      look({ x: (x0 + x1) / 2, y: (y0 + y1) / 2 - 18 / z }, z, seconds)
    }
    // on the first frame the size isn't known yet, so work it out again once it is
    if (w) go(); else { seconds = 0; later = go }
  }

  return {
    look, fit,
    show({ home = shown.home, route = shown.route }) {
      const lengths = route && route.reduce((list, p, i) => [...list, i ? list[i - 1] + between(route[i - 1], p) : 0], [])
      // the house stands beside the road where the route ends, so the rider stops right outside it
      const end = route?.at(-1); let spot = home
      if (home && end) { const dx = home.x - end[0], dy = home.y - end[1], far = Math.hypot(dx, dy); spot = far > 24 ? { x: end[0] + (dx / far) * 44, y: end[1] + (dy / far) * 40 - 6 } : { x: end[0] + 38, y: end[1] - 16 } }
      shown = { home: spot, route, lengths, whole: lengths?.at(-1) ?? 0 }
    },
    ride(part) { progress = part === null ? null : Math.max(0, Math.min(1, part)) },
    follow(zoom = 1.05) { if (progress === null || !shown.route) return; look(pointAt(shown.whole * progress), zoom, 0.8); following = true },
    cover(next) { top = next.top ?? top; bottom = next.bottom ?? bottom },
    centre: () => ({ x: cam.x, y: cam.y }),
    stop() { alive = false; cancelAnimationFrame(timer); for (const name in listeners) canvas.removeEventListener(name, listeners[name]) },
  }
}
