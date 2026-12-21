// The lookup retains Natural Earth's full rings. Only the marked vertices
// are needed for line drawing at globe scale.
const scale = 10000
const cell = 5 * scale
const columns = 72

function inside(ring, x, y) {
  let odd = false
  for (let i = 2; i < ring.length; i += 2) {
    const y0 = ring[i-1], y1 = ring[i+1]
    if ((y0 > y) === (y1 > y)) continue
    const x0 = ring[i-2], x1 = ring[i]
    if (x < x0 + (y-y0) * (x1-x0) / (y1-y0)) odd = !odd
  }
  return odd
}

function unpack(encoded, bounds, lines) {
  const ring = new Int32Array(encoded.length)
  let x = 0, y = 0, points = []
  function split() {
    if (points.length > 1) lines.push({code: bounds.code, points})
    points = []
  }
  for (let i = 0; i < encoded.length; i += 2) {
    // The low bit flags a display vertex. Both coordinates are deltas.
    x += encoded[i] >> 1
    y += encoded[i+1]
    ring[i] = x
    ring[i+1] = y
    bounds.west = Math.min(bounds.west, x)
    bounds.east = Math.max(bounds.east, x)
    bounds.south = Math.min(bounds.south, y)
    bounds.north = Math.max(bounds.north, y)
    if (!(encoded[i] & 1)) continue
    const lon = x / scale, lat = y / scale
    const last = points[points.length-1]
    // Suppress the artificial edges where polygons were cut for the map.
    if (last && (Math.abs(last[0]-lon) > 180 ||
        (Math.abs(lon) === 180 && last[0] === lon) ||
        (lat < -89.99 && last[1] < -89.99))) split()
    points.push([lon,lat])
  }
  split()
  return ring
}

export async function loadBorders() {
  const res = await fetch('./atlas/borders.bin')
  if (!res.ok) throw new Error('Country map unavailable ('+res.status+')')
  const stream = res.body.pipeThrough(new DecompressionStream('gzip'))
  const [polygons, icons, spans] = await new Response(stream).json()
  const lines = []
  const grid = new Map()
  for (const [code, encoded] of polygons) {
    const shape = {code, west: Infinity, east: -Infinity, south: Infinity, north: -Infinity}
    shape.rings = encoded.map(ring => unpack(ring, shape, lines))
    for (let y = Math.floor(shape.south/cell); y <= Math.floor(shape.north/cell); y++) {
      for (let x = Math.floor(shape.west/cell); x <= Math.floor(shape.east/cell); x++) {
        const key = y * columns + x
        if (!grid.has(key)) grid.set(key, [])
        grid.get(key).push(shape)
      }
    }
  }

  function findCountry(lat, lon) {
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90) return ''
    if (lat < -89.99) return 'AQ'
    const x = ((lon % 360 + 540) % 360 - 180) * scale
    const y = lat * scale
    const key = Math.floor(y / cell) * columns + Math.floor(x / cell)
    const candidates = grid.get(key)
    if (!candidates) return ''
    for (const p of candidates) {
      if (x < p.west || x > p.east || y < p.south || y > p.north) continue
      let hit = false
      // Toggle on each crossing to account for holes such as Lesotho.
      for (const ring of p.rings) if (inside(ring,x,y)) hit = !hit
      if (hit) return p.code
    }
    return ''
  }

  return {
    lines, findCountry,
    icon: code => Object.hasOwn(icons,code) ? icons[code] : '',
    extent: code => Object.hasOwn(spans,code) ? spans[code] : 0,
  }
}
