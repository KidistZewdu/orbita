import { drawMapArt } from './mapart.js'
import { collectLabels } from './maplabels.js'
import { landmarks } from './landmarks.js'
import { wrapLongitude } from './earthdata.js'
import { loadPlaces } from './places.js'

// Preserve a single geographic frame for the map, labels, terrain and pilot.
export async function chartData(world,tiles,span,base) {
  const labels=collectLabels(tiles,world.place,world.scale===1?landmarks:[])
  if (!tiles.length || world.scale>1) {
    const gaz=await loadPlaces()
    const east=111319.49*Math.cos(world.place.lat*Math.PI/180)/world.scale
    for (const p of gaz.cities) {
      const z=(world.place.lat-p.lat)*111319.49/world.scale
      if (Math.abs(z)>span*.5)continue
      const x=wrapLongitude(p.lon-world.place.lon)*east
      if(Math.abs(x)>span*.5)continue
      labels.push({x,z,name:p.name,kind:'area',priority:p.isCapital?92:69})
      if(labels.length>=220)break
    }
  }
  for (const p of labels) p.y=world.terrainHeight(p.x,p.z)+(p.height??(p.kind==='area'?26:p.kind==='road'?3:13))
  // Draw a small overview once. For a close look, rerasterize the original
  // vector paths around the camera, with a margin so panning reuses the image.
  let art=null,focus=null
  function draw() {
    if(art)return art
    if(!tiles.length)return base
    art=document.createElement('canvas')
    art.width=art.height=1536
    const ctx=art.getContext('2d')
    if(base)ctx.drawImage(base,0,0,art.width,art.height)
    drawMapArt(ctx,tiles,span)
    return art
  }
  function detail(x,z,size,width) {
    if(!tiles.length)return null
    if(focus && focus.width===width && focus.size===size &&
       Math.abs(x-focus.x)<size*.19 && Math.abs(z-focus.z)<size*.19)return focus
    const canvas=focus?.canvas??document.createElement('canvas')
    canvas.width=canvas.height=Math.min(2560,Math.ceil(width*1.4))
    const range=size*1.4
    const ctx=canvas.getContext('2d')
    drawMapArt(ctx,tiles,range,x,z)
    return focus={x,z,canvas,size,range,width}
  }
  const covers=(x,z)=>tiles.some(t=>x>=t.x&&x<=t.x+t.size&&z>=t.z&&z<=t.z+t.size)
  return {span,labels,tiles:tiles.length,base,draw,detail,covers}
}
