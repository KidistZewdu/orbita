// Fixed star positions keep the sky stable between resizes. A nearer layer of
// brighter stars moves a few pixels relative to the Milky Way on pointer move.
export function setupSky(reduced) {
  const canvas = document.querySelector('#sky canvas')
  const ctx = canvas.getContext('2d')
  const draw = () => {
    let seed = 4363
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const w = canvas.clientWidth, h = canvas.clientHeight
    const ratio = Math.min(2, devicePixelRatio)
    canvas.width = w * ratio
    canvas.height = h * ratio
    ctx.scale(ratio,ratio)
    for (let i=0; i<w*h/760; i++) {
      const x = w*random(), y = h*random()
      const radius = random()**6 * 1.12 + .23
      const opacity = .2 + random()*.8
      const hue = random() < .1 ? '255,226,192' : random() < .6 ? '178,211,255' : '240,244,255'
      ctx.globalAlpha = opacity
      if (radius > 1.02) {
        const glow = ctx.createRadialGradient(x,y,0,x,y,radius*7)
        glow.addColorStop(0,'rgba(180,211,255,.54)')
        glow.addColorStop(.3,'rgba(95,159,249,.13)')
        glow.addColorStop(1,'rgba(72,118,250,0)')
        ctx.fillStyle = glow
        ctx.fillRect(x-radius*7,y-radius*7,radius*14,radius*14)
      }
      ctx.fillStyle = 'rgb('+hue+')'
      ctx.beginPath()
      ctx.arc(x,y,radius,0,2*Math.PI)
      ctx.fill()
    }
  }
  new ResizeObserver(draw).observe(canvas)
  canvas.style.transition = 'transform 1.25s ease-out'
  window.addEventListener('pointermove', (event) => {
    if (reduced.matches || event.pointerType !== 'mouse') return
    canvas.style.transform = 'translate('+(event.clientX/innerWidth-.5)*-22+'px,'+(event.clientY/innerHeight-.5)*-18+'px)'
  })
}
