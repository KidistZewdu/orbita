import './flight.css'
import { setupAtlas } from './atlas.js'
import './expedition.css'
import { createExpedition, entryMarker, terrainRoutes } from './expedition.js'
import { enteringPlanet } from './geology.js'
import { Raycaster, Sphere, Vector3 } from 'three'
import { Pilot, destinations, nearest, flightLocation } from './navigation.js'
import { createUniverse } from './universe.js'

const allMovement = ['KeyW','KeyA','KeyS','KeyD','KeyE','KeyQ','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']
const cameraIcon = '<svg viewBox="0 0 24 24"><path d="M4 6.5h3l1.6-2h6.8l1.6 2h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="12.5" r="4"/></svg>'
const helpIcon = '<svg viewBox="0 0 24 24"><path d="M8.2 8a3.8 3.8 0 1 1 6.1 3c-1.5 1-2.3 1.3-2.3 3.5M12 18.6v.25" stroke-width="2.2"/></svg>'
const close = '<button class="dismiss round" aria-label="Close"><svg><use href="#close"/></svg></button>'

const ui = `
  <div class="vignette"></div>
  <div class="markers"></div>
  <div class="reticle" aria-hidden="true">
    <svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="1.4" fill="white"/>
      <path d="M23 4v6M4 23h6m26 0h6M14 16a11.5 11.5 0 0 0 0 14m18 0a11.5 11.5 0 0 0 0-14"/>
    </svg>
  </div>
  <div class="flight-hud">
    <div class="telemetry">
      <div class="pilot-mode"><svg><use href="#pilot"/></svg><span>Free flight</span></div>
      <h2 aria-live="polite"></h2>
      <div class="trip-bar" hidden><i></i></div>
    </div>
    <div class="shortcuts">
      <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Move</span>
      <span><svg viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/></svg>Drag to steer</span>
      <span><kbd>Shift</kbd> Boost</span>
    </div>
    <div class="tools">
      <button class="round help-toggle" title="Flight controls (?)" aria-label="Flight controls" aria-haspopup="dialog">${helpIcon}</button>
      <button class="round camera-toggle" title="Switch camera (C)" aria-label="First-person view" aria-pressed="false">${cameraIcon}</button>
      <button class="dest-toggle" aria-haspopup="dialog"><svg><use href="#directions"/></svg>Destinations<kbd>F</kbd></button>
    </div>
  </div>
  <div class="tour-bar" hidden>
    <span class="tour-status" aria-live="polite"></span>
    <button class="tour-speed" title="Change tour speed" aria-label="Change tour speed">1×</button>
    <button class="tour-next" title="Next planet" aria-label="Next planet"><svg viewBox="0 0 24 24"><path d="M5 5v14l10-7zM19 5v14"/></svg></button>
    <button class="tour-stop" title="Stop tour" aria-label="Stop tour"><svg><use href="#close"/></svg></button>
  </div>
  <button class="abort" hidden>Stop autopilot <kbd>Esc</kbd></button>
  <div class="touch-flight">
    <div class="thumbstick" aria-label="Movement joystick"><i></i></div>
    <button class="thrust" aria-label="Fly forward with boost">Boost</button>
  </div>
  <dialog class="destinations" aria-labelledby="destination-title">
    ${close}
    <h2 id="destination-title">Destinations</h2>
    <div class="route-type" role="group" aria-label="Flight plan">
      <button data-route="orbit"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><ellipse cx="12" cy="12" rx="11" ry="4" transform="rotate(-35 12 12)"/></svg>Orbit</button>
      <button data-route="explore"><svg viewBox="0 0 24 24"><path d="M2 19 10 5l5 8 3-4 5 10H2ZM7 10l3 2 2-2"/></svg>Explore</button>
      <button data-route="dive"><svg viewBox="0 0 24 24"><path d="m5 6 7 6 7-6M5 12l7 6 7-6"/></svg>Dive through</button>
    </div>
    <p class="plan-info"></p>
    <button class="all-planets"><svg viewBox="0 0 24 24"><path d="M6 4l13 8-13 8Z" fill="currentColor"/></svg>Dive through all 8 planets<span aria-hidden="true"></span></button>
    <div class="routes"></div>
    <button class="atlas-entry"><svg><use href="#directions"/></svg>Earth Atlas<span>Find a place</span><svg><use href="#arrow"/></svg></button>
    ${terrainRoutes}
  </dialog>
  <div class="map-tools" hidden>
    <button class="back-atlas"><svg class="flip"><use href="#arrow"/></svg> Earth Atlas</button>
    <button class="local-info" aria-label="Location and map data" aria-haspopup="dialog"><span></span> ⓘ</button>
  </div>
  <div class="map-sources" hidden>
    <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> ·
    <a href="https://openmaptiles.org" target="_blank" rel="noopener">© OpenMapTiles</a> ·
    <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>
  </div>
  <dialog class="map-data" aria-labelledby="data-title">
    ${close}
    <h2 id="data-title">Earth Atlas</h2>
    <p class="map-location" hidden></p>
    <p>Drag the globe and click a point, or search by name or coordinates. Choose Fly here, then use W A S D to move, Q and E to change altitude, and C for a clear view. Open Map (V) to pan and zoom the streets. Press L for labels or M for the atlas.</p>
    <p>Country flights start in a capital or major city where available. City flights use mapped streets and building footprints where available. Missing heights are estimated. The landmarks are artistic models. Regional views exaggerate relief and may omit small islands and streets.</p>
    <p>Online flights request nearby map and elevation tiles as you move. Only the Search OpenStreetMap button sends your search to Photon. Maps outside local coverage may load visible tiles from OpenStreetMap. The offline edition includes selected city maps.</p>
    <p class="credits">Places © <a href="https://www.geonames.org" target="_blank" rel="noopener">GeoNames</a> and Google Public Data under CC BY 4.0. Boundaries from Natural Earth. Terrain from NOAA ETOPO, Mapzen Terrain Tiles and AWS Open Data. Map tiles from <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> and © <a href="https://openmaptiles.org" target="_blank" rel="noopener">OpenMapTiles</a>. Map and search data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> under ODbL. Earth textures © Solar System Scope, CC BY 4.0. <a class="map-attribution" target="_blank" rel="noopener">Map and elevation credits</a></p>
  </dialog>
  <dialog class="flight-help" aria-labelledby="help-title">
    ${close}
    <h2 id="help-title">Flight controls</h2>
    <p>Fly straight into any planet, or choose a trip in Destinations. Press X to fly all the way through and emerge on the far side.</p>
    <dl>
      <div><dt>Move</dt><dd>W A S D</dd></div>
      <div><dt>Rise / descend</dt><dd>E / Q</dd></div>
      <div><dt>Steer</dt><dd>Drag or arrow keys</dd></div>
      <div><dt>Boost / brake</dt><dd>Shift / Space</dd></div>
      <div><dt>Destinations</dt><dd>F</dd></div>
      <div><dt>Switch camera</dt><dd>C</dd></div>
      <div><dt>Hide / show controls</dt><dd>H</dd></div>
      <div><dt>Enter planet / return to orbit</dt><dd>G</dd></div>
      <div><dt>Dive through planet</dt><dd>X</dd></div>
      <div><dt>Pause / resume dive</dt><dd>Space</dd></div>
      <div><dt>Speed up / reverse dive</dt><dd>W / S</dd></div>
      <div><dt>Street map / 3D flight</dt><dd>V</dd></div>
      <div><dt>Place labels</dt><dd>L</dd></div>
      <div><dt>Earth Atlas</dt><dd>M</dd></div>
      <div><dt>Earth orbit</dt><dd>R</dd></div>
    </dl>
    <p class="credits">On touchscreens, use the circle to move and drag the sky to steer. Landscapes and interiors are imagined. The four giant planets have cloud layers instead of solid surfaces. Depths are approximate.</p>
  </dialog>`

function markerVisible(camera,body) {
  const ray = body.center.clone().sub(camera.position)
  const length = ray.length()
  ray.normalize()
  return !destinations.some(other => {
    if (other === body) return false
    const delta = other.center.clone().sub(camera.position)
    const t = delta.dot(ray)
    return t > 0 && t < length && delta.lengthSq() - t*t < other.radius**2
  })
}

export function setupFlight(root,sound,reduced) {
  const get = selector => root.querySelector(selector)
  const canvas = get('canvas')
  const universe = createUniverse(canvas)
  const pilot = new Pilot()
  root.insertAdjacentHTML('beforeend',ui)
  const panel = get('.destinations')
  const help = get('.flight-help')
  const label = get('.telemetry h2')
  const mode = get('.pilot-mode span')
  const meter = get('.trip-bar')
  const progress = meter.firstElementChild
  const cancel = get('.abort')
  const cameraToggle = get('.camera-toggle')
  const stick = get('.thumbstick')
  let onboard = false, active = false, frame, last = 0, time=0, location, pointer
  const cinematic = enabled => document.body.classList.toggle('cinematic',enabled)

  const expedition=createExpedition(root,pilot,universe,sound,reduced)
  const home=destinations[2]
  const worlds=destinations.slice(0,8)
  let tour, pending, routeType='explore', atlas
  function map() {
    if (!active || atlas?.active) return
    panel.close()
    endTour()
    pending=null
    release()
    cinematic(false)
    expedition.stop()
    location=home
    pilot.start(2,universe.camera.aspect)
    atlas??=setupAtlas(root,universe,reduced,world=>{
      expedition.visit(home,world)
      sound.transition(2)
    },()=>{window.location.hash='flight/earth'})
    atlas.show()
  }
  function openAtlas() {
    if(window.location.hash==='#atlas')map()
    else window.location.hash='atlas'
  }
  get('.atlas-entry').onclick=openAtlas
  get('.back-atlas').onclick=openAtlas
  const credits=get('.map-attribution')
  if (window.orbitaOffline) {
    const data=document.querySelector('#licensing').textContent
    credits.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}))
  } else credits.href='./atlas/maps.txt'
  get('.local-info').onclick=()=>{
    const p=expedition.position()
    const details=get('.map-location')
    details.hidden=!p
    if(p)details.textContent=p.lat.toFixed(5)+', '+p.lon.toFixed(5)
    open(get('.map-data'))
  }
  get('.map-data').onclose=()=>{get('.map-location').hidden=true}

  function setRouteType(type) {
    routeType=type
    for (const choice of panel.querySelectorAll('[data-route]')) {
      choice.setAttribute('aria-pressed',String(choice.dataset.route===type))
    }
    panel.dataset.mode=type
    get('.landings').hidden=type==='orbit'
    get('.plan-info').textContent={
      orbit:'Fly to a planet, the Moon, the Sun or the station.',
      explore:'Choose a planet to explore its terrain or clouds.',
      dive:'Fly through the center and out the other side.',
    }[type]
  }
  for (const choice of panel.querySelectorAll('[data-route]')) {
    choice.onclick=()=>setRouteType(choice.dataset.route)
  }
  setRouteType(routeType)
  const tourBar=get('.tour-bar')
  const tourStatus=get('.tour-status')
  const speed=get('.tour-speed')
  const next=get('.tour-next')
  function endTour() {
    tour=null
    tourBar.hidden=true
  }
  function startTour() {
    const first=expedition.active?expedition.body:currentWorld()
    const order=worlds.slice(first.id).concat(worlds.slice(0,first.id))
    tour={order,index:-1,speed:1}
    speed.textContent='1×'
    tourBar.hidden=false
    nextStop()
  }
  function nextStop() {
    tour.index++
    const body=tour.order[tour.index]
    tour.wait=0
    tour.departing=false
    tourStatus.textContent=(tour.index+1)+' / '+worlds.length+'  ·  '+body.name
    next.hidden=tour.index===worlds.length-1
    descend(body,true)
  }
  function advanceTour(dt) {
    if (expedition.phase==='surface') {
      // Reversing all the way to Entry hands control back to the pilot.
      if (!expedition.farSide) return endTour()
      tour.wait+=dt
      if (tour.wait<3) return
      if (next.hidden) return endTour()
      tour.departing=true
      expedition.launch()
    } else if (!expedition.active && !pilot.trip) {
      if (tour.departing) nextStop()
      else endTour()
    }
  }
  get('.all-planets').onclick=startTour
  next.onclick=nextStop
  speed.onclick=()=>{
    tour.speed=tour.speed===4?1:tour.speed*2
    speed.textContent=tour.speed+'×'
  }
  get('.tour-stop').onclick=()=>{
    endTour()
    if (pilot.trip) { pilot.stop();updateHUD() }
    else if (expedition.phase==='approach') orbit()
    else expedition.cancelDive()
  }
  function orbit() {
    pending=null
    location=expedition.body
    expedition.stop()
    pilot.start(location.id,universe.camera.aspect)
    updateHUD()
  }
  function travel(body) {
    panel.close()
    pending=null
    if (expedition.active) {
      orbit()
      if (body===location) return
    }
    pilot.flyTo(body)
    sound.transition(body.id%8)
    updateHUD()
  }
  function currentWorld() {
    const target=pilot.trip?.body??location
    if (target.id<8) return target
    const range=world=>world.center.distanceTo(pilot.position)-world.radius
    return worlds.reduce((a,b)=>range(a)<range(b)?a:b)
  }
  function descend(body,through=false,index=0) {
    panel.close()
    if (expedition.active && body===expedition.body) {
      if (through && expedition.phase==='surface' && body!==home) expedition.dive()
      else expedition.land(body,index,through)
      return
    }
    if (expedition.active) orbit()
    const distance=pilot.position.distanceTo(body.center)
    const close=distance<=body.radius*Math.max(5,5.8/pilot.aspect) &&
      (body===location || nearest(pilot.position)===body)
    if (close && !pilot.trip) {
      pending=null
      location=body
      expedition.approach(body,index,through)
    } else {
      if (pilot.trip?.body!==body) travel(body)
      pending={trip:pilot.trip,index,through}
    }
  }
  for (const btn of root.querySelectorAll('[data-region]')) {
    btn.onclick=()=>{ endTour(); descend(home,routeType==='dive',Number(btn.dataset.region)) }
  }
  const indicators=[]
  for (const body of destinations) {
    const i=body.id
    const tile = document.createElement('button')
    tile.dataset.destination = body.name
    const name=body.name.toLowerCase()
    const thumbnail = i<8 ? '<img alt="" src="./views/'+name+'-small.webp">' :
      i===9 ? '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="10"/><circle cx="16" cy="16" r="4"/><path d="M16 6v6M16 20v6M6 16h6m8 0h6M2 10v12m28-12v12"/></svg>' :
      '<span class="sphere globe-'+name+'"></span>'
    tile.innerHTML='<span class="destination-thumb">'+thumbnail+'</span>'+body.name
    if (i>=8) tile.className='orbit-only'
    else get('.all-planets span').append(tile.querySelector('img').cloneNode())
    tile.addEventListener('click',()=>{
      endTour()
      if (routeType==='orbit'||i>=8) travel(body)
      else descend(body,routeType==='dive')
    })
    get('.routes').append(tile)
    const tag = document.createElement('button')
    tag.className='waypoint'
    tag.setAttribute('aria-label','Fly to '+body.name)
    tag.innerHTML='<i></i>'+body.name
    tag.addEventListener('click',()=>{ endTour(); travel(body) })
    get('.markers').append(tag)
    const entry=i<8?document.createElement('button'):null
    if (entry) {
      entry.className='waypoint enter-planet'
      entry.innerHTML=entryMarker(body.name)
      entry.onclick=()=>{ endTour(); descend(body) }
      get('.markers').append(entry)
    }
    indicators.push({body,tag,entry,pos:new Vector3()})
  }

  function waypoints() {
    const {camera}=universe
    const w=canvas.clientWidth,h=canvas.clientHeight
    const scale=h*0.5/Math.tan(camera.fov*Math.PI/360)
    const placed = []
    for (const {tag,entry,body,pos} of indicators) {
      const d=body.center.distanceTo(camera.position)
      const size=body.radius*scale/d
      pos.copy(body.center).project(camera)
      const x=w*(1+pos.x)/2, y=h*(1-pos.y)/2+size+22
      if (entry) {
        const visible=!pilot.trip && body===location && pos.z>=0 && pos.z<=1 &&
          size>Math.min(h*.115,w*.125) && x>0 && x<w && y-size>65 && y-size<h*.75 &&
          markerVisible(camera,body)
        entry.hidden=!visible
        if (visible) {
          const left=Math.min(w-96,Math.max(96,x))
          const centered=Math.abs(left-w*.5)<105
          const top=centered?h*.565:Math.min(h*.575,Math.max(h*.31,y-22-size*.58))
          entry.style.left=left+'px'
          entry.style.top=top+'px'
          placed.push({x:left,y:top,width:196})
          tag.hidden=true
          continue
        }
      }
      const width = body.id===9 ? 144 : 96
      const hidden = !!pilot.trip || size<Math.max(5,h*.012) || size>h*.17 ||
        pos.z>1 || pos.z<0 || x<width/2 || x>w-width/2 || y<90 || y>h*.79 ||
        (Math.abs(x-w*.5)<w*.23 && y>h*.57) ||
        placed.some(other=>Math.abs(other.x-x)<(width+other.width)*.5 && Math.abs(other.y-y)<35) ||
        !markerVisible(camera,body)
      tag.hidden=hidden
      if (!hidden) {
        tag.style.left=x+'px'
        tag.style.top=y+'px'
        placed.push({x,y,width})
      }
    }
  }

  function updateHUD() {
    const target = pilot.trip?.body
    const text = target ? target.name : location.name
    if (label.textContent!==text) label.textContent=text
    const state = target ? (pending?.trip===pilot.trip ? (pending.through?'Dive route':'Approach') : 'Autopilot') : 'Free flight'
    if (mode.textContent!==state) mode.textContent=state
    cancel.hidden=meter.hidden=!target
    if (target) progress.style.transform='scaleX('+pilot.trip.progress+')'
    root.classList.toggle('autopilot',!!target)
  }

  function toggleCamera() {
    if(expedition.chart.open)expedition.chart.toggle(false)
    onboard=!onboard
    cameraToggle.setAttribute('aria-pressed',String(onboard))
    cameraToggle.title=onboard?'Show spacecraft (C)':'First-person view (C)'
  }
  function open(dialog) {
    pilot.release()
    sound.flight(0)
    sound.planet(0,0)
    dialog.showModal()
  }
  for (const dialog of [panel,help,get('.map-data')]) {
    dialog.querySelector('.dismiss').onclick=()=>dialog.close()
    dialog.addEventListener('click',e=>{
      const rect=dialog.getBoundingClientRect()
      if (e.target===dialog && (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom)) dialog.close()
    })
  }
  cancel.onclick=()=>{ endTour(); pilot.stop(); updateHUD() }
  get('.dest-toggle').onclick=()=>open(panel)
  get('.help-toggle').onclick=()=>open(help)
  cameraToggle.onclick=toggleCamera

  function release() {
    pilot.release()
    stick.firstElementChild.style.transform=''
    pointer=null
    sound.flight(0)
    sound.planet(0,0)
  }
  window.addEventListener('blur',release)
  document.addEventListener('visibilitychange',release)
  window.addEventListener('keydown',e=>{
    if (!active || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('#nav.open')) return
    if (document.querySelector('dialog[open]')) {
      if (panel.open && e.code==='KeyF' && !e.repeat) panel.close()
      return
    }
    if (atlas?.active) {
      atlas.key(e)
      return
    }
    if (expedition.chart.controls(e)) { e.preventDefault(); return }
    if (e.code==='KeyM'&&!e.repeat) { openAtlas();return }
    if (e.target.type==='range' && e.code.startsWith('Arrow')) return
    if (allMovement.includes(e.code)) {
      e.preventDefault()
      if (e.repeat) return
      if (pilot.trip && !e.code.startsWith('Shift')) pilot.stop()
      pilot.keys.add(e.code)
      return
    }
    if (e.repeat) return
    if (e.code==='KeyF') open(panel)
    if (e.code==='KeyC') toggleCamera()
    if (e.code==='KeyH') {
      if(expedition.chart.open)expedition.chart.toggle(false)
      cinematic(!document.body.classList.contains('cinematic'))
    }
    if (e.code==='Slash') open(help)
    if (e.code==='KeyR'||e.code==='KeyG') endTour()
    if (e.code==='KeyG') {
      if (!expedition.active) descend(currentWorld())
      else if (expedition.phase==='surface' && !reduced.matches) expedition.launch()
      else orbit()
    }
    if (e.code==='KeyX') {
      if (!expedition.active) descend(currentWorld(),true)
      else expedition.dive()
    }
    if (e.code==='KeyR') travel(home)
    if (e.code==='Space' && expedition.active) {
      e.preventDefault()
      expedition.brake()
      return
    }
    if (e.code==='Space' && (pilot.trip || pilot.velocity.length()>.01 || e.target===document.body)) {
      e.preventDefault()
      pilot.stop()
    }
    if (e.code==='Escape') {
      if (document.body.classList.contains('cinematic')) cinematic(false)
      else if (tour) get('.tour-stop').click()
      else if (expedition.phase==='interior' || expedition.phase==='plunge') expedition.back()
      else if (expedition.active) orbit()
      else if (pilot.trip) pilot.stop()
      else window.location.hash=currentWorld().name.toLowerCase()
    }
  })
  window.addEventListener('keyup',e=>pilot.keys.delete(e.code))
  // Pick the nearest object under a click, even if the label is hidden.
  const picker = new Raycaster()
  const hit = new Vector3(), orb = new Sphere()
  function pick(e) {
    if (expedition.active) return
    const box = canvas.getBoundingClientRect()
    const x = (e.clientX-box.left)/box.width
    const y = (e.clientY-box.top)/box.height
    if (!onboard && Math.abs(x-.5)<.14 && y>.61 && y<.8) return
    picker.setFromCamera({x:x*2-1,y:1-2*y},universe.camera)
    let closest = Infinity, picked
    for (const body of destinations) {
      orb.set(body.center,body.radius)
      if (picker.ray.intersectSphere(orb,hit)) {
        const distance = hit.distanceTo(picker.ray.origin)
        if (distance < closest) {
          closest = distance
          picked = body
        }
      }
    }
    return picked
  }
  let down, dragging
  canvas.addEventListener('pointerdown',e=>{
    if (e.button!==0) return
    canvas.setPointerCapture(e.pointerId)
    down=pointer=e
    dragging=false
  })
  canvas.addEventListener('pointermove',e=>{
    if (!pointer) {
      canvas.style.cursor = pick(e) ? 'pointer' : ''
      return
    }
    if (e.pointerId!==pointer.pointerId) return
    if (!dragging && Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)<5) return
    dragging=true
    canvas.style.cursor='grabbing'
    const speed=2.1/Math.max(380,canvas.clientHeight)
    const control=expedition.active?expedition:pilot
    control.steer((e.clientX-pointer.clientX)*speed,(e.clientY-pointer.clientY)*speed)
    pointer=e
  })
  canvas.addEventListener('pointerup', e=>{
    if (!dragging && pointer?.pointerId===e.pointerId) {
      const body = pick(e)
      if (body) endTour()
      if (body && body.id<8 && body===location) descend(body)
      else if (body) travel(body)
    }
  })
  canvas.addEventListener('lostpointercapture',()=>{
    pointer=null
    canvas.style.cursor=''
  })
  stick.addEventListener('pointerdown',e=>{
    if (pilot.trip) pilot.stop()
    stick.setPointerCapture(e.pointerId)
    moveStick(e)
  })
  function moveStick(e) {
    if (!stick.hasPointerCapture(e.pointerId)) return
    const box=stick.getBoundingClientRect()
    const x=e.clientX-box.left-box.width/2, y=e.clientY-box.top-box.height/2
    const limit=Math.max(30,Math.hypot(x,y))
    pilot.stick.x=x/limit
    pilot.stick.y=y/limit
    stick.firstElementChild.style.transform='translate('+x*24/limit+'px,'+y*24/limit+'px)'
  }
  stick.addEventListener('pointermove',moveStick)
  stick.addEventListener('lostpointercapture',()=>{
    pilot.stick.x=pilot.stick.y=0
    stick.firstElementChild.style.transform=''
  })
  const thrust=get('.thrust')
  thrust.addEventListener('pointerdown',e=>{
    if (pilot.trip) pilot.stop()
    thrust.setPointerCapture(e.pointerId)
    pilot.keys.add('KeyW').add('ShiftLeft')
  })
  thrust.addEventListener('lostpointercapture',()=>{
    pilot.keys.delete('KeyW')
    pilot.keys.delete('ShiftLeft')
  })

  function resize() {
    if (!active) return
    universe.resize()
    pilot.aspect=universe.camera.aspect
  }
  new ResizeObserver(resize).observe(canvas)

  function tick(now) {
    if (!active) return
    frame=requestAnimationFrame(tick)
    const maxStep=tour?.speed>1 ? .47 : expedition.active && expedition.phase!=='surface' ? .28 : .12
    const dt=Math.min(maxStep,(now-last)/1000*(tour?.speed??1))
    last=now
    if (document.hidden || document.querySelector('dialog[open], #nav.open')) {
      sound.flight(0)
      sound.planet(0,0)
      return
    }
    if (atlas?.active) { atlas.draw(dt);return }
    if (tour) advanceTour(dt)
    if (!reduced.matches) time+=dt
    if (expedition.active) {
      location=expedition.body
      expedition.tick(dt,time,onboard)
      sound.flight(pilot.throttle,pilot.boost)
      return
    }
    const trip=pilot.trip
    const previous=pilot.position.clone()
    pilot.advance(dt,reduced.matches)
    if (trip && !pilot.trip) {
      if (trip===pending?.trip) {
        location=trip.body
        expedition.approach(location,pending.index,pending.through)
        pending=null
        return
      }
      location = trip.body
      sound.transition(location.id%8)
    }
    if (!trip && pilot.velocity.length()>.1) {
      const body=nearest(pilot.position)
      const range = body.center.distanceTo(pilot.position)
      if (enteringPlanet(body,previous.distanceTo(body.center),range)) {
        location=body
        pending=null
        expedition.approach(body)
        return
      }
      location=flightLocation(pilot,location,body)
    }
    sound.flight(pilot.throttle,pilot.boost)
    universe.draw(pilot,dt,time,onboard,reduced.matches)
    updateHUD()
    waypoints()
  }
  function enter(index,page) {
    if (active) leave()
    expedition.stop()
    active=true
    location=destinations[index]
    resize()
    pilot.start(index,universe.camera.aspect)
    if (page==='atlas') map()
    if (page==='tour') startTour()
    if (page==='surface' || page==='core') {
      expedition.land(location,0,page==='core',true)
    }
    get('.starting').hidden=true
    last=performance.now()
    tick(last)
  }
  function leave() {
    if (!active) return
    active=false
    atlas?.hide()
    get('.map-data').close()
    endTour()
    cancelAnimationFrame(frame)
    pending=null
    expedition.stop()
    pilot.stop()
    release()
    cinematic(false)
    panel.close()
    help.close()
  }
  return {enter,leave,map}
}
