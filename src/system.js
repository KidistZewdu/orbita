import './system.css'
import { planets, saturnIndex } from './planets.js'

// Distances are compressed so the inner planets remain easy to select.
// Portrait screens use a second composition with more room between labels.
const paths = [
  // orbit width (%), landscape angle, portrait angle, relative diameter
  [25,   158,  115, .22],
  [35,   -46,  -68, .34],
  [45,    58,   21, .37],
  [55,  -126, -151, .29],
  [69,    17,   56, .72],
  [80,   151, -100, .58],
  [90,   -64,  -36, .44],
  [100, -145,  124, .43],
]

function drawBelt(canvas) {
  const context = canvas.getContext('2d')
  const scale = Math.min(window.devicePixelRatio, 2)
  const w = canvas.width = Math.round(canvas.clientWidth * scale)
  const h = canvas.height = Math.round(canvas.clientHeight * scale)
  if (!w || !h) return
  context.fillStyle = '#c5dafe'
  const count = Math.round((w + h) / scale)
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2
    const r = .31 + .021 * (Math.random() - Math.random())
    const size = (.55 + Math.random()) * scale
    context.globalAlpha = .09 + .45 * Math.random()
    context.fillRect(w * (.5 + r * Math.cos(theta)), h * (.5 + r * Math.sin(theta)), size, size)
  }
}

export function setupSystem(onSelect) {
  const map = document.querySelector('.orbits')
  const sun = document.createElement('div')
  sun.className = 'sun'
  sun.setAttribute('role', 'img')
  sun.setAttribute('aria-label', 'Sun')
  const belt = document.createElement('canvas')
  belt.setAttribute('aria-hidden', 'true')
  map.append(belt, sun)
  new ResizeObserver(() => drawBelt(belt)).observe(map)

  planets.forEach(({ name, tint }, index) => {
    const [width, angle, portrait, diameter] = paths[index]
    const orbit = document.createElement('div')
    orbit.className = 'orbit'
    orbit.style.cssText = `--width:${width}%;--angle:${angle}deg;--portrait:${portrait}deg;--diameter:${diameter};--tint:${tint}`
    const button = document.createElement('button')
    const globe = new Image()
    globe.alt = ''
    globe.src = './views/' + name.toLowerCase() + '-small.webp'
    if (index === saturnIndex) globe.className = 'ringed'
    const label = document.createElement('span')
    label.textContent = name
    button.append(globe, label)
    button.addEventListener('click', () => onSelect(index))
    orbit.append(button)
    map.append(orbit)
  })
}
