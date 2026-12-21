import { Vector3 } from 'three'

const inks={
  landmark:'#ad4d0c',sight:'#8852bc',transit:'#1368ce',park:'#177c52',food:'#cc5c10',
  health:'#c72e56',shop:'#107b92',other:'#435e77',area:'#283e55',road:'#42586a',
}
const point=new Vector3()
const fonts=['600 12px Inter, sans-serif','650 13px Inter, sans-serif','680 15px Inter, sans-serif']
const widths=new Map()
function measure(ctx,text,index) {
  const id=text+index
  if(!widths.has(id)) {
    if(widths.size>4000)widths.clear()
    ctx.font=fonts[index]
    widths.set(id,ctx.measureText(text).width)
  }
  return widths.get(id)
}

export function drawHeading(ctx,x,y,yaw,r) {
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(-yaw)
  ctx.fillStyle='#0079ff28'
  ctx.beginPath()
  ctx.arc(0,0,r*1.52,0,Math.PI*2)
  ctx.fill()
  ctx.lineWidth=2.4
  ctx.strokeStyle='white'
  ctx.lineJoin='round'
  ctx.fillStyle='#076aff'
  ctx.shadowColor='#0c38699c'
  ctx.shadowBlur=6
  ctx.beginPath()
  ctx.moveTo(0,-r);ctx.lineTo(r*.77,r*.8);ctx.lineTo(0,r*.46);ctx.lineTo(-r*.77,r*.8)
  ctx.closePath()
  ctx.stroke();ctx.fill()
  ctx.restore()
}

function badge(ctx,x,y,kind) {
  ctx.save()
  ctx.translate(x,y)
  ctx.fillStyle=inks[kind]
  ctx.strokeStyle='#fff'
  ctx.lineWidth=1.7
  ctx.beginPath()
  ctx.arc(0,0,8.8,0,Math.PI*2)
  ctx.fill();ctx.stroke()
  ctx.lineCap='round'
  ctx.lineJoin='round'
  ctx.lineWidth=1.3
  const icon={
    sight:'M-5 -1L0 -4L5 -1ZM-3 0V3M0 0V3M3 0V3M-4 4H4',
    landmark:'M0 -5L1.6 -1.7L5 -1.6L2.4 1L3 4.7L0 3L-3 4.7L-2.4 1L-5 -1.6L-1.6 -1.7Z',
    transit:'M-3 3V-4H3V3ZM-3 0H3M-2 3L-3 4M2 3L3 4',
    food:'M-4 -4V0H0V-4M-2 -4V4M4 4V-4L2 0H4',
    park:'M0 -5L4 2H-4ZM0 2V5',
    health:'M-4 0H4M0 -4V4',
    shop:'M-4 -2H4L5 4H-5ZM-2 -2Q0 -7 2 -2',
    other:'M0 -4A3 3 0 1 1 -.01 -4M-2 1L0 4L2 1',
  }[kind]
  if(icon)ctx.stroke(new Path2D(icon))
  ctx.restore()
}

// Reject label overlaps in screen space, including the ship, map and controls.
// Work only on visible candidates and use a stable priority across frames.
export function drawLabels(ctx,w,h,world,camera,mpp,mode,onboard,anchor) {
  const mini=mode==='mini',map=mode!=='flight'
  const labels=world.chart.labels
  const candidates=[]
  const small=w<=760,landscape=h<560
  const max=mini?3:Math.min(map?64:22,Math.max(5,Math.floor(w*h/(map?23500:49000))))
  const top=mini?0:landscape?105:small?113:145
  const bottom=mini?h-22:h-(landscape?70:small?147:110)
  const inUse=[]
  if(!mini) {
    if(map)inUse.push([w/2-21,h/2-21,w/2+21,h/2+21],[w-107,h/2-86,w,h/2+86])
    else {
      if(!onboard)inUse.push([w*.338,h*.565,w*.662,h*.84])
      inUse.push([w-(small?130:259),0,w,landscape?168:small?172:255])
    }
  } else inUse.push([w/2-11,h/2-11,w/2+11,h/2+11])
  const {x:cx,z:cz}=camera.position
  function add(p) {
    if(mini&&p.kind!=='area'&&p.kind!=='landmark'&&p.kind!=='road')return
    const dx=p.x-cx,dz=p.z-cz
    let x,y
    if(map) {
      x=w/2+dx/mpp
      y=h/2+dz/mpp
    } else {
      point.set(p.x,p.y,p.z).project(camera)
      if(point.z>1||point.z< -1)return
      x=(1+point.x)*w/2
      y=(1-point.y)*h/2
    }
    if(x<8||x>w-8||y<top+6||y>bottom-7)return
    const d=Math.hypot(dx,dz)
    if(!map && d>2100)return
    const score=p.priority+(p.kind==='road'?7:0)-d*(map ? .017 : .024)
    candidates.push({p,x,y,score})
  }
  if(anchor)add(anchor)
  for (const label of labels)add(label)
  candidates.sort((a,b)=>b.score-a.score)
  const names=new Set()
  ctx.save()
  ctx.textBaseline='middle'
  ctx.lineJoin='round'
  const crowded=small&&!mini
  for(const {p,x,y} of candidates) {
    if(names.size>=max)break
    const key=p.name.toLowerCase()
    if(names.has(key))continue
    const road=p.kind==='road',area=p.kind==='area',icon=!mini&&!road&&!area
    const index=road||mini?0:area&&!crowded?2:1
    const width=measure(ctx,p.name,index)
    if(width>(mini?w*.83:small?166:225))continue
    // Keep the dot over the point even when its text has to go on the left.
    const left=icon&&x+width+28>w
    let tx=icon?x+(left?-15-width:15):x-width/2
    const x0=Math.min(tx,x)-12,y0=y-(map?13:19)
    const x1=Math.max(tx+width,x)+12,y1=y+(map?13:19)
    if(x0<0 || x1>w || inUse.some(([a,b,c,d])=>x0<c&&x1>a&&y0<d&&y1>b))continue
    inUse.push([x0,y0,x1,y1])
    names.add(key)
    ctx.font=fonts[index]
    ctx.strokeStyle=map?'#fffffff0':'#0a1b2bde'
    ctx.lineWidth=map?3.7:3.3
    ctx.fillStyle=map?inks[p.kind]:road?'#fff9d6':'white'
    ctx.strokeText(p.name,tx,y)
    ctx.fillText(p.name,tx,y)
    if(icon)badge(ctx,x,y,p.kind)
  }
  ctx.restore()
  return [...names]
}
