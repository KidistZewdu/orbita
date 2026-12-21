import { planets, earthIndex, saturnIndex } from './planets.js'

const radians = Math.PI/180
const clamp = (value, limit) => Math.min(limit, Math.max(-limit, value))

export function setupViewer(reduced) {
  const stage = document.querySelector('.stage')
  const canvas = document.querySelector('#globe')
  const poster = document.querySelector('#poster')
  const drag = document.querySelector('#drag')
  const resetButton = document.querySelector('.reset')
  const hint = stage.querySelector('.hint span')
  const touches = new Map()
  let index, yaw, pitch, zoom, ready = false, frame = 0, time = 0
  let speed = 0, last = 0, generation = 0, dirty = true, world
  let worldPromise
  function reset() {
    if (index == null) return
    yaw = -Math.PI/2 - planets[index].angle*radians
    pitch = (index === earthIndex ? 24 : index === saturnIndex ? 21 : index === 4 ? -7 : 6) * radians
    zoom = 1
    time = speed = 0
    stage.style.setProperty('--zoom',1)
    stage.classList.remove('changed')
    resetButton.hidden = true
    dirty = true
  }

  function draw(now) {
    frame = requestAnimationFrame(draw)
    if (!ready || stage.hidden || document.hidden || document.querySelector('dialog[open]')) return
    if (!dirty && (reduced.matches || now - last < 1000 / 40)) return
    const dt = Math.min(.08, (now - last)/1000)
    last = now
    if (!reduced.matches && !touches.size) {
      time += dt
      yaw += (speed + (index === 1 || index === 6 ? -.012 : .012))*dt
      speed *= Math.exp(-dt*3.8)
    }
    world.render(yaw, pitch, time)
    dirty = false
  }

  function change(dx,dy,scale = 1) {
    yaw += dx
    pitch = clamp(pitch+dy, 1.48)
    const maxZoom = matchMedia('(max-width:720px), (max-aspect-ratio:1/1)').matches ? 1.23 : 1.48
    zoom = Math.min(maxZoom,Math.max(.64,zoom*scale))
    stage.style.setProperty('--zoom',zoom)
    stage.classList.add('changed')
    resetButton.hidden = false
    dirty = true
  }
  async function select(next) {
    const id = ++generation
    const direction = index == null ? 0 : (next-index+8)%8 <= 4 ? 1 : -1
    index = next
    ready = false
    reset()
    poster.style.backgroundImage = 'url("./views/'+planets[index].name.toLowerCase()+'.webp")'
    stage.classList.remove('ready')
    if (!reduced.matches && !stage.hidden) {
      const layer = stage.querySelector('#scene')
      layer.getAnimations().forEach(animation => animation.cancel())
      layer.animate([
        {opacity:0, translate:direction * 22 + '% 0', scale:direction ? .66 : .91},
        {opacity:1, translate:'0 0',scale:1}
      ],{duration:880,easing:'cubic-bezier(.17,.8,.25,1)'})
    }
    if (canvas.hidden) return
    try {
      worldPromise ??= import('./globe.js').then(({createGlobe}) => createGlobe(canvas))
      world = await worldPromise
      if (id !== generation || !(await world.select(next)) || id !== generation) return
      world.render(yaw, pitch, time)
      ready = true
      stage.classList.remove('still')
      drag.hidden = false
      hint.textContent = 'Drag to rotate'
      stage.classList.add('ready')
      if (!frame) frame = requestAnimationFrame(draw)
    } catch (err) {
      if (id !== generation) return
      console.warn('Using a still render of the planet.',err)
      canvas.hidden = !world
      stage.classList.add('still')
      hint.textContent = 'Still view'
      drag.hidden = true
    }
  }
  canvas.addEventListener('webglcontextlost', () => {
    ready = false
    stage.classList.remove('ready')
  })
  canvas.addEventListener('webglcontextrestored', () => select(index))
  new ResizeObserver(() => {
    if (!stage.hidden && world) {
      world.resize()
      dirty = true
    }
  }).observe(canvas)

  function separation() {
    const [p1,p2] = touches.values()
    return Math.hypot(p2.clientX-p1.clientX,p2.clientY-p1.clientY)
  }
  drag.addEventListener('pointerdown',e => {
    if (e.button !== 0) return
    drag.setPointerCapture(e.pointerId)
    touches.set(e.pointerId,e)
    speed = 0
  })
  drag.addEventListener('pointermove',e => {
    const prev = touches.get(e.pointerId)
    if (!prev) return
    if (touches.size > 1) {
      const d = separation()
      touches.set(e.pointerId,e)
      if (d > 0) change(0,0,separation()/d)
    } else {
      const sensitivity = 3.1/(drag.clientWidth*zoom)
      const dx = (e.clientX - prev.clientX)*sensitivity
      change(dx, (e.clientY-prev.clientY)*sensitivity)
      speed = clamp(dx*1000/Math.max(12,e.timeStamp-prev.timeStamp),2.7)
      touches.set(e.pointerId,e)
    }
  })
  drag.addEventListener('lostpointercapture',e => touches.delete(e.pointerId))
  drag.addEventListener('dblclick',reset)
  drag.addEventListener('wheel',e => {
    if (e.ctrlKey || stage.hidden) return
    e.preventDefault()
    change(0,0,Math.exp(-.0015*e.deltaY))
  },{passive:false})
  resetButton.addEventListener('click',reset)
  function handleKey(key) {
    if (stage.hidden || drag.hidden) return
    switch (key.toLowerCase()) {
      case 'a': change(-.18,0); break
      case 'd': change(.18,0); break
      case 'w': change(0,-.18); break
      case 's': change(0,.18); break
      case '+': case '=': change(0,0,1.12); break
      case '-': change(0,0,1/1.12); break
      case '0': reset()
    }
  }
  return { select, handleKey, reset }
}
