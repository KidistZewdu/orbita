import { MathUtils, PerspectiveCamera, Vector2, Vector3 } from 'three'
import { createLandscape, regions } from './terrain.js'
import { createInterior } from './interior.js'
import { planetLayer } from './geology.js'
import { createRocky } from './rocky.js'
import { createGiant } from './giants.js'
import { createLocalWorld } from './localworld.js'
import { createLiveChart } from './livechart.js'
import { wrapLongitude } from './earthdata.js'
import { earthIndex } from './planets.js'

const {clamp, damp, lerp, smoothstep} = MathUtils
const opposite = [2,0,0]
const skyTints=['#dfdbd5','#ffcc86','#edfaff','#ffcfb3','#ffe7cc','#ffedcc','#c0f9ff','#aacaff']
const cavernTints=['#16141d','#351a05','#220d0a','#340f0a','#311f1e','#332219','#072635','#06183d']
const earthSpawns=[[0,175,-.19,0,56],[65,175,-.115,.413,75],[94,175,-.15,.46,62]]
const markers = [
  '<path d="M4 15c3-4 6-3 9-1s5 1 7 0M3 19q2-2 5 0t5 0 6 0M13 11a4 4 0 1 0-7-1"/>',
  '<path d="m2 19 9-15 5 9 2-3 5 9H2Zm5-9 3 1.5L12 10l2 1"/>',
  '<path d="M2 18h20M2 14h3l2-8h4l2 12m3 0 1.5-9H21l1 4"/>'
]
const icon=body=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+body+'</svg>'
const down=icon('<path d="m5 6 7 6 7-6M5 12l7 6 7-6"/>')
const play=icon('<path fill="currentColor" d="M7 4 19 12 7 20Z"/>')
const pause=icon('<path stroke-width="3.5" d="M8 6v12M16 6v12"/>')

export const entryMarker=name=>down+'Enter '+name+' <kbd>G</kbd>'
export const terrainRoutes = `
  <section class="landings">
    <h3>Earth locations</h3>
    <div>${regions.map((name,i)=>'<button data-region="'+i+'">'+icon(markers[i])+name+'</button>').join('')}</div>
  </section>`

const controls = `
  <div class="planet-controls">
    <button class="dive">${down}<span></span><kbd>X</kbd></button>
    <div class="crossing">
      <button class="round play-pause"></button>
      <div class="depth-track">
        <input type="range" min="0" max="10000" value="0" step="1" aria-label="Planet crossing">
        <div><button data-point="0">Entry</button><button data-point=".5">Center</button><button data-point="1">Exit</button></div>
      </div>
    </div>
  </div>`

// Keep at most the two sides of the current world in GPU memory. Local
// materials share textures, so dispose each resource once per scene.
function disposeWorld(world) {
  const resources=new Set()
  world.scene.traverse(object=>{
    if (object.isInstancedMesh) resources.add(object)
    if (object.geometry) resources.add(object.geometry)
    if (!object.material) return
    for (const material of [].concat(object.material)) {
      resources.add(material)
      if (material.map) resources.add(material.map)
      for (const {value} of Object.values(material.uniforms??{})) {
        if (value?.isTexture) resources.add(value)
      }
    }
  })
  for (const item of resources) item.dispose()
}

// Keep space coordinates independent of the local landscape (metres) and
// passage (fraction of a diameter). Veils mask the two changes of scale.
export function createExpedition(root,pilot,universe,sound,reduced) {
  const get=sel=>root.querySelector(sel)
  get('.vignette').insertAdjacentHTML('beforebegin','<div class="veil"></div>')
  get('.telemetry').insertAdjacentHTML('afterend',controls)
  get('.flight-hud').insertAdjacentHTML('beforebegin','<div class="chapter" role="status"></div>')
  const veil=get('.veil'), chapter=get('.chapter')
  const mode=get('.pilot-mode span'), title=get('.telemetry h2')
  const scrub=get('.depth-track input'), toggle=get('.play-pause')
  const view=new PerspectiveCamera(61,1,.25,6500)
  view.rotation.order='YXZ'
  const chart=createLiveChart(root,()=>{ view.rotation.y=0; motion.setScalar(0) })
  const vertical=new Vector3(0,1,0)
  const motion=new Vector3(), move=new Vector3(), offset=new Vector2()
  const landscapes=new Map()
  let body, giant, radiusKm, autoDive
  let antipode,extension,retryAt=0
  const nameOfPlace=()=>surface?.place?.name??(body.id===earthIndex?regions[region]:body.name)
  function releaseLocal() {
    antipode?.abort()
    antipode=null
    if (surface?.place) {
      disposeWorld(surface)
      surface=null
    }
  }
  const lift=()=>sound.planet(.28+.72*pilot.throttle,0,body.id)
  function focus(target) {
    releaseLocal()
    if (target===body) return
    for (const world of landscapes.values()) disposeWorld(world)
    landscapes.clear()
    surface=null
    if (tunnel) disposeWorld(tunnel)
    tunnel=null
    body=target
    giant=body.id>=4
    radiusKm=planetLayer(body.id,.5).depth
    root.style.setProperty('--world-color',body.tint)
    get('.dive span').textContent='Dive through '+body.name
    scrub.setAttribute('aria-label','Journey through '+body.name)
  }
  let surface, region, tunnel, phase, elapsed, progress, paused, scrubbing, passageTime
  let start, rotation, end, entryPose, destination, atFarSide=false

  function setPhase(next,text='') {
    extension?.abort()
    extension=null
    retryAt=0
    phase=root.dataset.phase=next
    const mapped=!!surface?.place
    chart.setActive(mapped && next==='surface')
    get('.map-tools').hidden=!(mapped && (next==='surface'||next==='interior'))
    get('.map-sources').hidden=!(mapped && next!=='interior' && next!=='space' && next!=='locating')
    if (mapped) get('.local-info span').textContent=surface.detail
    root.classList.toggle('local-flight',mapped)
    elapsed=0
    chapter.textContent=text
    root.classList.toggle('transit',!['space','interior','surface'].includes(phase))
    root.classList.remove('autopilot')
    get('.trip-bar').hidden=get('.abort').hidden=true
    pilot.stop()
    motion.setScalar(0)
    pilot.bank=pilot.boost=pilot.throttle=0
    veil.style.opacity=0
  }
  function fade(amount,bright=true) {
    veil.style.backgroundColor=(bright?skyTints:cavernTints)[body.id]
    veil.style.opacity=amount
  }
  function stop() {
    releaseLocal()
    setPhase('space')
    autoDive=false
    sound.planet(0,0)
  }
  function select(index) {
    region=index
    if (!landscapes.has(index)) {
      if (landscapes.size>=2) {
        const key=landscapes.keys().next().value
        disposeWorld(landscapes.get(key))
        landscapes.delete(key)
      }
      const world=body.id===earthIndex ? createLandscape(index)
        : giant ? createGiant(body.id,Boolean(index)) : createRocky(body.id,Boolean(index))
      landscapes.set(index,world)
    }
    surface=landscapes.get(index)
  }
  function ground() {
    return Math.max(0,surface.terrainHeight(view.position.x,view.position.z))
  }
  function localPose() {
    const {x,y,z,pitch,yaw}=surface.pose
    view.position.set(x,y,z)
    view.rotation.set(pitch,yaw,0)
  }
  function visit(target,world) {
    focus(target)
    surface=world
    surface.anchor={name:world.place.name,kind:world.place.kind==='city'?'area':'landmark',
      x:0,z:0,y:world.terrainHeight(0,0)+(world.place.height??30),priority:110}
    atFarSide=false
    autoDive=false
    localPose()
    if (reduced.matches) return setPhase('surface')
    setPhase('descent','Approaching '+nameOfPlace())
    end={position:view.position.clone(),pitch:view.rotation.x}
    fade(1)
  }
  function spawn() {
    const [x,z,pitch,yaw,height]=body.id===earthIndex?earthSpawns[region]:[0,175,-.14,0,giant?100:65]
    view.position.set(x,0,z)
    view.position.y=ground()+height
    view.rotation.set(pitch,yaw,0)
  }
  function land(target,index=0,through=false,immediate=false) {
    focus(target)
    autoDive=through
    select(index)
    spawn()
    atFarSide=false
    if (immediate||reduced.matches) {
      setPhase('surface')
      if (autoDive) dive()
      return
    }
    setPhase('descent',giant?'Entering the clouds of '+body.name:'Descending to '+nameOfPlace())
    end={position:view.position.clone(),pitch:view.rotation.x}
    fade(1)
  }
  function approach(target,index=0,through=false) {
    if (reduced.matches) return land(target,index,through,true)
    focus(target)
    autoDive=through
    destination=index
    // Approach along a planet-relative radius, preserving the side of arrival.
    start=pilot.position.clone().sub(body.center)
    rotation=pilot.rotation.clone()
    view.position.copy(pilot.position)
    view.lookAt(body.center)
    end=view.quaternion.clone()
    setPhase('approach','Approaching '+body.name)
    sound.transition(body.id)
  }
  function launch() {
    setPhase('launch','Leaving '+body.name)
    start={height:view.position.y,pitch:view.rotation.x}
    sound.transition(5)
  }
  function dive() {
    if (phase==='approach'||phase==='descent') autoDive=true
    if (phase!=='surface' && phase!=='survey') return
    autoDive=false
    entryPose={position:view.position.clone(),rotation:view.rotation.clone(),region,atFarSide}
    setPhase('plunge',giant?'Diving below the clouds':'Breaking through the surface')
    sound.transition(4)
    if (reduced.matches) enterPassage()
  }
  function setPaused(value) {
    paused=value
    toggle.innerHTML=value?play:pause
    toggle.setAttribute('aria-label',value?'Resume journey':'Pause journey')
    toggle.title=(value?'Resume':'Pause')+' (Space)'
  }
  function enterPassage() {
    tunnel??=createInterior(body.id)
    setPhase('interior')
    passageTime=progress=0
    offset.setScalar(0)
    scrubbing=false
    setPaused(false)
  }
  async function emerge(far) {
    if (surface.place && far) {
      const source=surface.positionAt(view.position.x,view.position.z)
      const place={lat:-source.lat,lon:wrapLongitude(source.lon+180),kind:'pin',name:'Antipode'}
      setPhase('locating','Mapping the far side…')
      sound.planet(0,0)
      const controller=antipode=new AbortController()
      try {
        const world=await createLocalWorld(place,controller.signal)
        if (controller.signal.aborted) return
        disposeWorld(surface)
        surface=world
        localPose()
      } catch (error) {
        if (controller.signal.aborted) return
        console.error(error)
        return emerge(false)
      }
    } else if (far) {
      select(body.id===earthIndex?opposite[entryPose.region]:1-entryPose.region)
      spawn()
    } else {
      if (!surface.place) select(entryPose.region)
      view.position.copy(entryPose.position)
      view.rotation.copy(entryPose.rotation)
    }
    atFarSide=far || entryPose.atFarSide
    end={position:view.position.clone(),rotation:view.rotation.clone()}
    setPhase('emerge',(far?'Far side  ·  ':'Returning to ')+nameOfPlace())
    sound.transition(body.id)
    if (reduced.matches) setPhase('surface')
  }
  function steer(dx,dy) {
    if (phase==='surface') {
      view.rotation.y-=dx
      view.rotation.x=clamp(view.rotation.x-dy,-1.48,surface.place?-.36:1.48)
      pilot.turn=clamp(pilot.turn+dx*3,-1,1)
    } else if (phase==='interior') {
      offset.x=clamp(offset.x+dx*3,-1,1)
      offset.y=clamp(offset.y-dy*3,-1,1)
    }
  }
  const held=key=>Number(pilot.keys.has(key))
  // Request the next patch before reaching this one's edge. Keep the old
  // ground under the pilot until we have a compatible replacement.
  async function extendFlight(x,z) {
    const source=surface
    const job=extension=new AbortController()
    const next={...source.positionAt(x,z),name:source.place.name,kind:'pin'}
    try {
      const world=await createLocalWorld(next,job.signal)
      const pos=view.position
      const dx=pos.x-x,dz=pos.z-z
      if(job.signal.aborted || source!==surface || world.scale!==source.scale ||
          Math.max(Math.abs(dx),Math.abs(dz))>world.limit*.7 ||
          (source.tiles && !world.tiles && world.detail!=='Open water')) {
        disposeWorld(world)
        return
      }
      const altitude=pos.y-ground()
      if(source.anchor) {
        const a=source.anchor,px=a.x-x,pz=a.z-z
        world.anchor={...a,x:px,z:pz,y:world.terrainHeight(px,pz)+a.y-source.terrainHeight(a.x,a.z)}
      }
      surface=world
      pos.set(dx,altitude+world.terrainHeight(dx,dz),dz)
      get('.local-info span').textContent=world.detail
      disposeWorld(source)
    } catch(error) {
      if (!job.signal.aborted) console.warn('Map extension unavailable',error)
    } finally {
      if (extension===job) {
        extension=null
        retryAt=elapsed+(surface===source?10:1)
      }
    }
  }
  function navigate(dt) {
    const turn=held('ArrowRight')-held('ArrowLeft')
    const tilt=held('ArrowDown')-held('ArrowUp')
    if(!chart.open)steer(turn*dt*1.36,tilt*dt)
    const x=held('KeyD')-held('KeyA')+pilot.stick.x+(chart.open?turn:0)
    const y=held('KeyE')-held('KeyQ')
    const z=held('KeyS')-held('KeyW')+pilot.stick.y+(chart.open?tilt:0)
    // In the atlas the camera can look straight down without steering the
    // craft underground. Forward/back stays level and Q/E controls altitude.
    move.set(x,0,z)
    if(surface.place)move.applyAxisAngle(vertical,chart.open?0:view.rotation.y)
    else move.applyQuaternion(view.quaternion)
    move.y+=y
    move.clampLength(0,1)
    const power=move.length()
    pilot.boost=damp(pilot.boost,(held('ShiftLeft')||held('ShiftRight'))*power,5,dt)
    pilot.throttle=damp(pilot.throttle,power,7,dt)
    pilot.bank=damp(pilot.bank,reduced.matches?0:-clamp(x+turn+pilot.turn,-1,1)*.27,6,dt)
    pilot.turn*=Math.exp(-dt*6)
    motion.lerp(move.multiplyScalar(49+126*pilot.boost),1-Math.exp(-dt*6))
    const altitude=surface.place?view.position.y-ground():0
    const pos=view.position.addScaledVector(motion,dt)
    const panned=chart.open&&chart.pan(pos)
    const bound=surface.limit??1350
    pos.x=clamp(pos.x,-bound,bound)
    pos.z=clamp(pos.z,-bound,bound)
    const floor=ground()
    if(surface.place)pos.y=floor+chart.altitude(altitude+motion.y*dt)
    const minHeight=floor+12
    const ceiling=surface.place?Math.max(surface.pose.y+500,floor+1450):800
    pos.y=clamp(pos.y,minHeight,ceiling)
    if (pos.y<=minHeight && (y<0 || (!surface.place && z<0 && view.rotation.x<-.65))) {
      dive()
      return
    }
    if (pos.y>=ceiling && (y>0 || (z<0 && view.rotation.x>.65))) {
      launch()
      return
    }
    const extent=Math.max(Math.abs(pos.x),Math.abs(pos.z))
    const outward=panned||pos.x*motion.x+pos.z*motion.z>0||extent===bound
    if(surface.place && extent>=bound*.72 && outward && !extension && elapsed>=retryAt)
      extendFlight(pos.x,pos.z)
    const edge=extent>=bound
    chapter.textContent=edge?(extension?'Loading nearby terrain…':surface.place?'Press M to choose another location':'Region edge · Turn back or choose a destination'):pos.y>=ceiling?'Press G to return to orbit':''
    const height=Math.round((pos.y-floor)*(surface.scale??1))
    mode.textContent=(atFarSide?'Far side':surface.place?'Earth':giant?'Clouds':'Surface')+'  ·  '+(height>3000?(height/1000).toFixed(1)+' km':height+' m')
    if (title.textContent!==nameOfPlace()) title.textContent=nameOfPlace()
  }
  function passage(dt,onboard) {
    const x=held('KeyD')-held('KeyA')+held('ArrowRight')-held('ArrowLeft')+pilot.stick.x
    const y=held('KeyE')-held('KeyQ')+held('ArrowUp')-held('ArrowDown')-pilot.stick.y
    const hold=paused||scrubbing
    if (x) offset.x=damp(offset.x,clamp(x,-1,1),6,dt)
    if (y) offset.y=damp(offset.y,clamp(y,-1,1),6,dt)
    const boost=held('ShiftLeft')||held('ShiftRight')
    const rate=held('KeyS')?-1.6:held('KeyW')?2:1
    if (!hold) progress=clamp(progress+dt*rate*(1+boost*2)/28,0,1)
    if (!hold && (progress>=1 || (progress<=0 && rate<0))) return emerge(progress>=1)
    const {name,depth}=planetLayer(body.id,progress)
    const km=Math.round(depth).toLocaleString('en-US')+' km'
    mode.textContent=(hold?'Paused':(progress<.5)===(rate>0)?'Diving':'Rising')+'  ·  '+km
    if (title.textContent!==name) title.textContent=name
    if (!scrubbing) scrub.value=Math.round(progress*10000)
    scrub.setAttribute('aria-valuetext',name+', '+km+' deep')
    scrub.style.setProperty('--crossed',progress*100+'%')
    pilot.throttle=hold?0:.62
    pilot.boost=hold?0:boost
    pilot.bank=reduced.matches?0:-offset.x*.17
    if (!hold && !reduced.matches) passageTime+=dt
    tunnel.update(progress,passageTime,universe.camera.aspect,offset.x,offset.y,reduced.matches)
    universe.drawScene(tunnel.scene,tunnel.camera,pilot,passageTime,onboard,reduced.matches,depth/radiusKm,body.id)
    const fadeIn=reduced.matches?0:1-smoothstep(elapsed,0,.48)
    fade(Math.max(fadeIn,smoothstep(progress,.978,1)),progress>.5)
    sound.planet(0,hold?0:.23+.77*depth/radiusKm,body.id)
  }

  function tick(dt,time,onboard) {
    if (phase==='locating') return
    elapsed+=dt
    const aspect=universe.camera.aspect
    if (phase==='departure') {
      const p=reduced.matches?1:clamp(elapsed/1.95,0,1)
      pilot.position.copy(end).setLength(lerp(body.radius*1.013,end.length(),1-(1-p)**2)).add(body.center)
      pilot.rotation.slerpQuaternions(rotation,start,smoothstep(p,.25,1))
      pilot.throttle=1-p
      universe.draw(pilot,dt,time,onboard,reduced.matches)
      fade(1-smoothstep(p,0,.44))
      sound.planet(1-p,0,body.id)
      if (p>=1) stop()
      return
    }
    if (phase==='approach') {
      const p=clamp(elapsed/1.95,0,1)
      pilot.rotation.slerpQuaternions(rotation,end,smoothstep(p,0,.57))
      pilot.position.copy(start).setLength(lerp(start.length(),body.radius*1.013,p*p)).add(body.center)
      pilot.throttle=.8
      universe.draw(pilot,dt,time,onboard,reduced.matches)
      fade(smoothstep(p,.65,1))
      sound.planet(p*p,0,body.id)
      if (p>=1) land(body,destination,autoDive)
      return
    }
    if (phase==='interior') return passage(dt,onboard)
    if (phase==='launch') {
      const p=reduced.matches?1:clamp(elapsed/1.25,0,1)
      view.position.y=lerp(start.height,Math.max(1220,start.height+450),p*p)
      view.rotation.x=lerp(start.pitch,-1.16,smoothstep(p,0,.95))
      fade(smoothstep(p,.28,1))
      pilot.throttle=p
      if (p>=1) {
        setPhase('departure','Returning to orbit')
        pilot.start(body.id,aspect)
        end=pilot.position.clone().sub(body.center)
        start=pilot.rotation.clone()
        view.position.copy(pilot.position)
        view.lookAt(body.center)
        rotation=view.quaternion.clone()
        fade(1)
        return
      }
    } else if (phase==='descent') {
      const p=clamp(elapsed/2.9,0,1), height=(1-p)**2.4
      view.position.copy(end.position)
      view.position.y+=655*height
      view.position.z+=310*(1-p)**2
      view.rotation.x=lerp(-.99,end.pitch,smoothstep(p,0,.87))
      pilot.throttle=1-p
      fade(1-smoothstep(p,0,.45))
      if (p>=1) {
        if (autoDive) setPhase('survey',nameOfPlace())
        else setPhase('surface')
      }
    } else if (phase==='survey') {
      const p=clamp(elapsed/2.4,0,1)
      view.position.z=end.position.z-30*smoothstep(p,0,1)
      view.position.y=Math.max(view.position.y,ground()+20)
      if (p>=1 || !autoDive) {
        setPhase('surface')
        if (autoDive) dive()
      }
    } else if (phase==='plunge') {
      const p=clamp(elapsed/1.65,0,1)
      view.rotation.x=lerp(entryPose.rotation.x,-1.56,smoothstep(p,0,.73))
      view.position.y=lerp(entryPose.position.y,ground()+.5,p**2.7)
      pilot.throttle=p
      fade(smoothstep(p,.72,1),false)
      if (p>=1) {
        enterPassage()
        return passage(0,onboard)
      }
    } else if (phase==='emerge') {
      const p=clamp(elapsed/2.1,0,1)
      view.rotation.x=lerp(1.04,end.rotation.x,smoothstep(p,.05,1))
      view.position.y=lerp(ground()+1,end.position.y,1-(1-p)**2)
      pilot.throttle=1-p
      fade(1-smoothstep(p,0,.37))
      if (p>=1) setPhase('surface')
    }
    if (phase==='surface') navigate(dt)
    view.aspect=aspect
    view.fov=61+(reduced.matches?0:11*pilot.boost)
    view.updateProjectionMatrix()
    surface.update(view,time,reduced.matches)
    if(!chart.open)universe.drawScene(surface.scene,view,pilot,time,onboard,reduced.matches)
    if(surface.place && phase==='surface')chart.draw(surface,view,onboard)
    lift()
  }
  function brake() {
    if (phase==='interior') setPaused(!paused)
    else if (phase==='surface') { motion.setScalar(0); pilot.release() }
  }
  get('.dive').onclick=dive
  toggle.onclick=brake
  for (const button of root.querySelectorAll('.depth-track button')) button.onclick=()=>{
    const point=Number(button.dataset.point)
    if (point===0 || point===1) emerge(point===1)
    else {progress=point;setPaused(true)}
  }
  scrub.onpointerdown=e=>{scrubbing=true;scrub.setPointerCapture(e.pointerId)}
  scrub.onlostpointercapture=()=>{scrubbing=false}
  scrub.oninput=()=>{progress=Number(scrub.value)/10000}
  scrub.onchange=()=>{if (phase==='interior' && (progress===0 || progress===1)) emerge(progress===1)}
  return {get active(){return phase!=='space'},get phase(){return phase},get body(){return body},get farSide(){return atFarSide},
    position:()=>surface?.positionAt?.(view.position.x,view.position.z),
    chart,cancelDive:()=>{autoDive=false},
    approach,land,visit,launch,stop,tick,steer,dive,brake,back:()=>emerge(false)}
}
