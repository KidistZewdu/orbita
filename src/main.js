import { planets, earthIndex } from './planets.js'
import { Soundscape } from './sound.js'
import { setupSky } from './sky.js'
import { setupViewer } from './viewer.js'

const get = selector => document.querySelector(selector)
const listen = (selector, fn) => get(selector).addEventListener('click',fn)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const sound = new Soundscape()
const viewer = setupViewer(reduced)
const about = get('#about')
const nav = get('#nav')
const full = get('#fullscreen')
const menu = get('#hamburger')
const audio = get('#sound')
const strip = get('.scroller')
const track = get('.track')
let current, view, systemReady, flight, flightReady

setupSky(reduced)
for (const [i,planet] of planets.entries()) {
  const button = document.createElement('button')
  button.className = 'planet'
  button.style.setProperty('--thumb',planet.size+'px')
  button.style.setProperty('--tint',planet.tint)
  const img = new Image()
  img.src = './views/'+planet.name.toLowerCase()+'-small.webp'
  img.alt = ''
  img.draggable = false
  const symbol = document.createElement('span')
  symbol.className = 'symbol'
  symbol.append(img)
  button.append(symbol,planet.name)
  button.addEventListener('click',() => go(i))
  track.append(button)
}

function centerStrip(smooth) {
  const chosen = track.children[current]
  if (!chosen) return
  const left = chosen.getBoundingClientRect().left - strip.getBoundingClientRect().left
  strip.scrollBy({left:left + (chosen.offsetWidth-strip.clientWidth)/2,
    behavior:smooth && !reduced.matches ? 'smooth' : 'instant'})
}
new ResizeObserver(() => centerStrip(false)).observe(strip)

function updatePlanet(i) {
  const planet = planets[i]
  const word = planet.name
  document.body.dataset.planet = word.toLowerCase()
  get('#title').textContent = word
  get('#number').textContent = String(i+1).padStart(2,'0')
  get('#intro').textContent = planet.intro
  get('#explore span').textContent = 'Explore '+word
  get('#detail-title').textContent = word
  for (const key of ['kind','story','distance','diameter','year','gravity']) {
    get('#'+key).textContent = planet[key]
  }
  document.body.style.setProperty('--letter-size',(word.length <= 5 ? 8.4 : word.length === 6 ? 7.35 : 6.18)+'vw')
  for (const [j,button] of Array.from(track.children).entries()) {
    if (j === i) button.setAttribute('aria-current','true')
    else button.removeAttribute('aria-current')
  }
  centerStrip(true)
  viewer.select(i)
}

function render() {
  const [route, page, stage] = location.hash.slice(1).split('/')
  const match = planets.findIndex(p => p.name.toLowerCase() === route)
  const next = match >= 0 ? match : earthIndex
  const mode = route === 'flight' || route === 'atlas' ? 'flight' : route === 'system' ? 'system' : page === 'details' ? 'detail' : 'explorer'
  const system = mode === 'system'
  const flying = mode === 'flight'
  if (!flying) flight?.leave()
  get('.flight').hidden = !flying
  document.body.dataset.view = mode
  get('.detail').hidden = mode !== 'detail'
  get('.copy').hidden = mode !== 'explorer'
  get('.system').hidden = !system
  get('.picker').hidden = get('.stage').hidden = system || flying
  for (const action of ['system','flight','explorer','atlas']) {
    const button = get('[data-action='+action+']')
    if (action === (route==='atlas'?'atlas':mode === 'detail' ? 'explorer' : mode)) button.setAttribute('aria-current','page')
    else button.removeAttribute('aria-current')
  }
  if (flying) {
    const locationId = planets.findIndex(planet => planet.name.toLowerCase() === page)
    flightReady ??= import('./flight.js').then(({setupFlight}) => {
      flight = setupFlight(get('.flight'),sound,reduced)
      return flight
    })
    flightReady.then(pilot => {
      if (!get('.flight').hidden) pilot.enter(locationId >= 0 ? locationId : earthIndex, route==='atlas'?'atlas':stage ?? page)
    }).catch(error => {
      console.error(error)
      const status=get('.starting')
      status.hidden=false
      get('.flight').classList.add('flight-failed')
      status.textContent=/Error creating WebGL context/.test(error?.message)
        ? 'Couldn’t start WebGL 2. Check graphics acceleration in your browser.'
        : 'Couldn’t load the flight. Reload to try again.'
      const retry=document.createElement('button')
      retry.textContent='Reload Orbita'
      retry.onclick=()=>location.reload()
      status.append(retry)
    })
  } else if (system) {
    systemReady ??= import('./system.js').then(({setupSystem}) => setupSystem(i=>go(i,'explorer')))
  } else {
    if (current !== next) {
      if (current !== undefined) sound.transition(next)
      current = next
      updatePlanet(current)
    }
  }
  const section = get('.'+(mode === 'explorer' ? 'copy' : mode))
  if (!reduced.matches) section.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:480,easing:'ease-out'})
  if (mode !== view && view) {
    if (mode === 'detail') get('.back').focus({preventScroll:true})
    if (view === 'detail' && mode === 'explorer') get('#explore').focus({preventScroll:true})
    if (window.scrollY) window.scrollTo(0,0)
  }
  view = mode
  document.title = (route==='atlas'?'Earth Atlas':flying ? 'Flight' : system ? 'Solar System' : planets[current].name) + ' — Orbita'
}
function go(i,mode = view) {
  if (mode !== "system" && current === (i+8)%8 && mode === view) {viewer.reset(); return}
  if (mode === 'flight') {location.hash = '#flight/'+planets[i].name.toLowerCase(); return}
  const hash = mode === 'system' ? '#system' : '#'+planets[(i+8)%8].name.toLowerCase()+(mode === 'detail' ? '/details' : '')
  if (hash === location.hash) {viewer.reset(); return}
  location.hash = hash
}
window.addEventListener('hashchange',render)
listen('#previous',()=>go(current-1))
listen('#next',()=>go(current+1))
listen('#launch',()=>go(current,'flight'))
listen('[data-action=flight]',()=>{ if (location.hash.split('/')[0]==='#atlas') location.hash='flight/earth'; else if (view !== 'flight') go(current ?? earthIndex,'flight') })
listen('[data-action=atlas]',()=>{ if (location.hash==='#atlas') flight?.map(); else location.hash='atlas' })
listen('#explore',()=>go(current,'detail'))
listen('.back',()=>go(current,'explorer'))
listen('[data-action=explorer]',()=>go(current ?? earthIndex,'explorer'))
listen('[data-action=system]',()=>go(current,'system'))
listen('[data-action=about]',()=>about.showModal())
listen('.close',()=>about.close())
about.addEventListener('click',event => {
  const box = about.getBoundingClientRect()
  const outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom
  if (event.target === about && outside) about.close()
})
function setMenu(open) {
  nav.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',String(open))
  menu.setAttribute('aria-label',open ? 'Close menu' : 'Open menu')
  menu.querySelector('use').setAttribute('href',open ? '#close' : '#menu')
}
listen('#hamburger',()=>setMenu(!nav.classList.contains('open')))
document.addEventListener('click',e=>{ if (!menu.contains(e.target)) setMenu(false) })
listen('#sound',async () => {
  try {
    const on = await sound.setEnabled(!sound.enabled)
    audio.setAttribute('aria-pressed',String(on))
    const label = on ? 'Sound on' : 'Sound off'
    audio.setAttribute('aria-label',label)
    audio.querySelector('.sound-label').textContent = label
  } catch {
    audio.querySelector('.sound-label').textContent = 'Audio unavailable'
    audio.disabled = true
  }
})
full.hidden = !document.fullscreenEnabled
listen('#fullscreen',async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch { full.hidden = true }
})
document.addEventListener('fullscreenchange',()=>{
  const active = !!document.fullscreenElement
  full.title = active?'Exit fullscreen':'Enter fullscreen'
  full.setAttribute('aria-label',full.title)
  full.querySelector('use').setAttribute('href',active ? '#contract' : '#expand')
})
window.addEventListener('keydown',e => {
  if (view === 'flight' && !nav.classList.contains('open')) return
  if (about.open || e.ctrlKey || e.altKey || e.metaKey) return
  if (e.key === 'Escape') {
    if (nav.classList.contains('open')) setMenu(false)
    else if (view !== 'explorer') go(current ?? earthIndex,'explorer')
    return
  }
  if (view === 'system' || view === 'flight') return
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault()
    go(current+(e.key === 'ArrowRight' ? 1 : -1))
  } else viewer.handleKey(e.key)
})
render()
