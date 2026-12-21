import './livechart.css'
import { MathUtils } from 'three'
import { localGrid } from './earthdata.js'
import { drawHeading,drawLabels } from './chartlabels.js'

const {clamp}=MathUtils
const mapControlsHtml=`
  <button class="map-preview" title="Open street map (V)" aria-label="Open street map" aria-pressed="false">
    <canvas aria-hidden="true"></canvas>
    <span>Map <svg viewBox="0 0 24 24"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg></span>
  </button>
  <button class="map-flight" title="Return to 3D flight (V)"><svg><use href="#pilot"/></svg>3D flight</button>
  <div class="chart-zoom">
    <button title="Zoom in" aria-label="Zoom in on streets">+</button>
    <button title="Zoom out" aria-label="Zoom out from streets">−</button>
    <button title="Reset zoom and heading" aria-label="Reset zoom and heading"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.7"/><path d="M2 12H5M19 12H22M12 2V5M12 19V22"/></svg></button>
  </div>
  <div class="chart-distance"></div>`
const labelButton=`<button class="chart-names" aria-label="Show place labels" aria-pressed="true" title="Toggle place labels (L)">
  <svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/></svg><span>Labels</span></button>`

// Only request tiles visible in the open map. Browser HTTP caching and an
// origin-only referrer are required for interactive OSM Standard map use.
const rasterTiles=new Map()
function streets(ctx,center,w,h,metres) {
  if(window.orbitaOffline||Math.abs(center.lat)>85||!/^https?:$/.test(location.protocol))return false
  const g=localGrid(center.lat,center.lon)
  const z=clamp(Math.round(14+Math.log2(g.width/(256*metres))),1,19)
  const factor=2**(z-14),n=2**z,tile=g.width/(factor*metres)
  const x0=g.x*factor-w/(2*tile),y0=g.y*factor-h/(2*tile)
  let drawn=0
  for(let x=Math.floor(x0);x<x0+w/tile;x++)for(let y=Math.max(0,Math.floor(y0));y<Math.min(n,y0+h/tile);y++){
    const url='https://tile.openstreetmap.org/'+z+'/'+((x%n+n)%n)+'/'+y+'.png'
    let img=rasterTiles.get(url)
    if(!img) {
      img=new Image()
      img.referrerPolicy='strict-origin-when-cross-origin'
      img.crossOrigin='anonymous'
      img.src=url
      rasterTiles.set(url,img)
      if(rasterTiles.size>96)rasterTiles.delete(rasterTiles.keys().next().value)
    }
    if(img.complete&&img.naturalWidth) {
      const left=Math.round((x-x0)*tile),top=Math.round((y-y0)*tile)
      ctx.drawImage(img,left,top,Math.round((x+1-x0)*tile)-left,Math.round((y+1-y0)*tile)-top)
      drawn++
    }
  }
  return drawn>0
}

function prepare(canvas,w,h) {
  const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(3600000/(w*h)))
  const width=Math.round(w*scale),height=Math.round(h*scale)
  if(canvas.width!==width||canvas.height!==height) {
    canvas.width=width
    canvas.height=height
  }
  const ctx=canvas.getContext('2d')
  ctx.setTransform(width/w,0,0,height/h,0,0)
  ctx.clearRect(0,0,w,h)
  return ctx
}

export function createLiveChart(root,onReset) {
  const get=sel=>root.querySelector(sel)
  get('.viewport').insertAdjacentHTML('afterend','<canvas class="map-overlay" aria-label="Moving map"></canvas>')
  get('.map-tools').insertAdjacentHTML('beforeend',labelButton)
  get('.map-tools').insertAdjacentHTML('afterend',mapControlsHtml)
  const overlay=get('.map-overlay'),mini=get('.map-preview'),preview=get('.map-preview canvas')
  const names=get('.chart-names'),meter=get('.chart-distance')
  let open=false,active=false,showNames=true,zoom=1,mpp=1,dx=0,dz=0,climb=0
  let last='',drawnAt=0,worldRef
  const pointers=new Map()
  function toggle(value=!open){
    open=active&&value
    root.classList.toggle('overhead',open)
    mini.setAttribute('aria-pressed',String(open))
    pointers.clear()
    dx=dz=climb=0
    last=''
  }
  function setActive(enabled){
    active=enabled
    if(!enabled) {
      toggle(false)
      zoom=1
      worldRef=null
      overlay.width=preview.width=1
    }
  }
  function zoomBy(multiplier){
    zoom=clamp(zoom*multiplier,.34,5)
    last=''
  }
  mini.onclick=()=>toggle(true)
  get('.map-flight').onclick=()=>toggle(false)
  get('.chart-zoom button:first-child').onclick=()=>zoomBy(1.45)
  get('.chart-zoom button:nth-child(2)').onclick=()=>zoomBy(1/1.45)
  get('.chart-zoom button:last-child').onclick=()=>{
    zoom=1
    dx=dz=0
    onReset()
  }
  names.onclick=()=>{
    showNames=!showNames
    names.setAttribute('aria-pressed',String(showNames))
    last=''
  }
  const gap=()=>{
    const [a,b]=pointers.values()
    return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
  }
  overlay.onpointerdown=e=>{
    if(e.button!==0||!open)return
    overlay.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,e)
  }
  overlay.onpointermove=e=>{
    const prev=pointers.get(e.pointerId)
    if(!prev)return
    const dist=pointers.size===2?gap():0
    pointers.set(e.pointerId,e)
    if(dist)zoomBy(gap()/dist)
    else {
      dx+=(prev.clientX-e.clientX)*mpp
      dz+=(prev.clientY-e.clientY)*mpp
    }
  }
  overlay.onlostpointercapture=e=>pointers.delete(e.pointerId)
  overlay.onwheel=e=>{
    e.preventDefault()
    zoomBy(Math.exp(-clamp(e.deltaY,-240,240)*.0023))
  }
  get('.viewport').addEventListener('wheel',e=>{
    if(!active||open||e.ctrlKey)return
    e.preventDefault()
    climb=clamp(climb+e.deltaY*.55,-360,360)
  },{passive:false})
  function controls(e) {
    if(!active||e.repeat||document.body.classList.contains('cinematic'))return false
    if(e.code==='KeyV'||(open&&e.code==='Escape'))toggle()
    else if(e.code==='KeyL')names.click()
    else if(open&&(e.code==='Equal'||e.code==='Minus'))zoomBy(e.code==='Equal'?1.4:1/1.4)
    else return false
    return true
  }
  function pan(pos) {
    const moved=!!(dx||dz)
    pos.x+=dx
    pos.z+=dz
    dx=dz=0
    return moved
  }
  function altitude(height) {
    if(!climb)return height
    const next=clamp(height+climb,14,1400)
    climb=0
    return next
  }
  function draw(world,camera,onboard) {
    if(!active||document.body.classList.contains('cinematic'))return
    const w=root.clientWidth,h=root.clientHeight
    if(!w||!h)return
    const {x,y,z}=camera.position,yaw=camera.rotation.y
    const now=performance.now()
    const key=[x.toFixed(1),y.toFixed(1),z.toFixed(1),yaw.toFixed(4),camera.rotation.x.toFixed(4),camera.fov.toFixed(2),w,h,onboard,open,zoom].join('/')
    if(worldRef===world&&last===key&&now-drawnAt<500)return
    if(worldRef===world&&last&&now-drawnAt<24)return
    last=key;worldRef=world;drawnAt=now
    const layer=prepare(overlay,w,h)
    const {chart}=world
    const width=open?w:preview.clientWidth,height=open?h:preview.clientHeight
    if(!width||!height)return
    const ctx=open?layer:prepare(preview,width,height)
    const image=chart.draw()
    const extent=Math.max(width,height)
    mpp=(open?Math.min(chart.span*.41,Math.max(830,extent*1.46))/zoom:Math.min(chart.span*.38,1550))/extent
    const region=chart.span/mpp
    const left=width*.5-(x+chart.span*.5)/mpp,top=height*.5-(z+chart.span*.5)/mpp
    ctx.fillStyle=image?'#d1ddca':'#91d3f5'
    ctx.fillRect(0,0,width,height)
    if(image)ctx.drawImage(image,left,top,region,region)
    const wide=left>0||top>0||left+region<width||top+region<height
    const uncovered=!chart.covers(x,z)
    const raster=image && showNames && (uncovered || (open&&wide)) &&
      streets(ctx,world.positionAt(x,z),width,height,mpp*world.scale)
    if(open&&!raster&&chart.tiles) {
      const close=chart.detail(x,z,extent*mpp,Math.max(overlay.width,overlay.height))
      const side=close.range/mpp
      ctx.drawImage(close.canvas,w*.5+(close.x-x)/mpp-side/2,h*.5+(close.z-z)/mpp-side/2,side,side)
    }
    if(!raster&&showNames)drawLabels(ctx,width,height,world,camera,mpp,open?'map':'mini',false,world.anchor)
    drawHeading(ctx,width/2,height/2,yaw,open?15:10)
    if(open){
      const units=mpp*world.scale
      const order=10**Math.floor(Math.log10(100*units))
      const length=([5,2,1].find(t=>t*order<=100*units)??1)*order
      meter.textContent=length>=1000?length/1000+' km':length+' m'
      meter.style.width=length/units+'px'
    } else if(showNames){
      drawLabels(layer,w,h,world,camera,mpp,'flight',onboard,world.anchor)
    }
  }
  return {draw,toggle,setActive,controls,pan,altitude,get open(){return open}}
}
