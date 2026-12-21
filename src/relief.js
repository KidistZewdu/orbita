// North-up equirectangular rasters. Cell centres are half a pixel inside
// the antimeridian and poles. See public/atlas/relief.txt for attribution.
const elevations = new Float32Array(256)
for (let i = 1; i < 256; i++) {
  // Zero is reserved for water. Finer bins near sea level preserve lowlands.
  elevations[i] = (i - 20) ** 2 * (i < 20 ? -1.25 : .16)
}

async function raster(url, grayscale) {
  const image = new Image()
  image.src = url
  await image.decode()
  const width = image.naturalWidth, height = image.naturalHeight
  const pixels = new Uint8Array(width * height * (grayscale ? 1 : 3))

  // Avoid a second full-size RGBA copy of the elevation grid and stay under
  // mobile canvas limits. Read lossless elevations at their original scale.
  const canvas = document.createElement('canvas')
  canvas.width = Math.min(width, 2048)
  canvas.height = 128
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  for (let y = 0; y < height; y += canvas.height) {
    for (let x = 0; x < width; x += canvas.width) {
      const w = Math.min(canvas.width, width - x), h = Math.min(canvas.height, height - y)
      ctx.drawImage(image, x, y, w, h, 0, 0, w, h)
      const { data } = ctx.getImageData(0, 0, w, h)
      for (let j = 0; j < h; j++) {
        const offset = (y + j) * width + x
        if (grayscale) {
          for (let i = 0; i < w; i++) pixels[offset + i] = data[(j * w + i) * 4]
        } else {
          for (let i = 0; i < w; i++) {
            const src = (j * w + i) * 4, dest = (offset + i) * 3
            pixels[dest] = data[src]
            pixels[dest + 1] = data[src + 1]
            pixels[dest + 2] = data[src + 2]
          }
        }
      }
    }
  }
  canvas.width = canvas.height = 0
  return { width, height, pixels }
}

function channel(data, i, j, k, l, u, v, offset) {
  const a = data[3*i + offset], b = data[3*j + offset]
  const c = data[3*k + offset], d = data[3*l + offset]
  return Math.round((a + (b-a)*u) * (1-v) + (c + (d-c)*u) * v)
}

// No per-vertex allocations. Wrap longitude across the date line but never
// blend the first and last latitude rows together.
function sample(grid, lat, lon, mode) {
  const { width, height, pixels } = grid
  const x = (((lon + 180) % 360 + 360) % 360) * (width / 360) - .5
  const y = Math.max(0, Math.min(height - 1, (90 - lat) * (height / 180) - .5))
  const x0 = Math.floor(x), y0 = Math.floor(y)
  const u = x - x0, v = y - y0
  const i = y0 * width + (x0 < 0 ? width - 1 : x0)
  const j = y0 * width + ((x0 + 1) % width)
  const next = y0 < height - 1 ? width : 0
  const k = i + next, l = j + next
  if (mode === 'color') {
    return (channel(pixels,i,j,k,l,u,v,0) << 16)
         | (channel(pixels,i,j,k,l,u,v,1) << 8)
         | channel(pixels,i,j,k,l,u,v,2)
  }
  const a = pixels[i], b = pixels[j], c = pixels[k], d = pixels[l]
  const w0 = (1-u)*(1-v), w1 = u*(1-v), w2 = (1-u)*v, w3 = u*v
  const wet = (a ? 0 : w0) + (b ? 0 : w1) + (c ? 0 : w2) + (d ? 0 : w3)
  if (mode === 'water') return wet >= .5
  if (wet >= .5) return 0
  // Decode each corner before interpolation, so the blend is in metres.
  return elevations[a]*w0 + elevations[b]*w1 + elevations[c]*w2 + elevations[d]*w3
}

async function decodeRelief() {
  const relief = await raster('./atlas/relief.png', true)
  const day = await raster('./textures/earth/day.jpg', false)
  return {
    width: relief.width, heightPixels: relief.height,
    cellDegrees: 360 / relief.width,
    height: (lat, lon) => sample(relief, lat, lon, 'height'),
    isWater: (lat, lon) => sample(relief, lat, lon, 'water'),
    // Source colors are display-space sRGB. The terrain renderer supplies
    // directional lighting and shade using the generated surface normals.
    color: (lat, lon) => sample(day, lat, lon, 'color'),
  }
}

let reliefPromise
export function loadRelief() {
  return reliefPromise ??= decodeRelief().catch(error => {
    reliefPromise = undefined
    throw error
  })
}
