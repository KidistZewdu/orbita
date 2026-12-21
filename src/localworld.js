import {
  BackSide, CanvasTexture, DirectionalLight, DoubleSide, FogExp2, HemisphereLight,
  MathUtils, Mesh, MeshLambertMaterial, PlaneGeometry, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace,
} from 'three'
import { addBuildings } from './citymesh.js'
import { drawStreets } from './streetmap.js'
import { landmarks,createLandmark } from './landmarks.js'
import { mapData,offsetPoint,wrapLongitude } from './earthdata.js'
import { chartData } from './chartdata.js'
import { loadRelief } from './relief.js'
import { createAtmosphere } from './atmosphere.js'

const {clamp,lerp}=MathUtils

function sky(scene,regional) {
  const dome=new Mesh(new SphereGeometry(1,32,16),new ShaderMaterial({
    depthWrite:false,side:BackSide,
    vertexShader:`varying vec3 dir;
      void main(){
        dir=position;
        gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
      }`,
    fragmentShader:`varying vec3 dir;
      void main(){
        vec3 v=normalize(dir);
        float g=length(v-normalize(vec3(-.55,.4,-.95)));
        float t=max(0.,v.y);
        vec3 color=mix(vec3(.97,.885,.795),vec3(.19,.49,.8),1.-exp(-t*3.8));
        color+=vec3(1.,.8,.54)*(.39*exp(-g*4.)+1.3*exp(-g*20.));
        gl_FragColor=vec4(color,1.);
      }`,
  }))
  dome.frustumCulled=false
  dome.renderOrder=1001
  const sun=new DirectionalLight(0xffe1bb,regional?3.2:2.36)
  sun.position.set(-600,regional?360:620,-580)
  scene.add(dome,sun,new HemisphereLight(0xddeeff,0xf4c8a4,regional?1.42:1.97))
  scene.fog=new FogExp2(0xc8ddee,regional ? .00033 : .00040)
}

function openWater(place,tiles,relief,dem) {
  if (place.kind!=='pin' || tiles.some(t=>t.layers.building?.length || t.layers.transportation?.length)) return false
  for (const x of [-7500,0,7500]) for (const z of [-7500,0,7500]) {
    const p=offsetPoint(place,x,z)
    if (!relief.isWater(p.lat,p.lon) || dem?.(x/6,z/6)>0) return false
  }
  return true
}

// Keep the local renderer in metres for street flight. If nothing is mapped,
// show the actual surrounding region at a wider scale, with exaggerated relief.
export async function createLocalWorld(place,signal) {
  const [relief,data]=await Promise.all([loadRelief(),mapData(place,signal)])
  if(signal.aborted) throw new DOMException('Canceled','AbortError')
  const {tiles,grid,dem}=data
  const focus=place.kind==='landmark'
  const scene=new Scene()
  if (openWater(place,tiles,relief,dem)) {
    const weather=createAtmosphere(scene,0)
    const pose={x:0,z:0,y:125,yaw:.55,pitch:-.42}
    const world={scene,place,pose,limit:1950,scale:1,detail:'Open water',terrainHeight:()=>0,
      update:weather.update,positionAt:(x,z)=>offsetPoint(place,x,z)}
    world.chart=await chartData(world,[],6400,null)
    return world
  }
  const macro=!tiles.length&&!dem&&!focus
  const scale=macro?28:1
  const pos=(x,z)=>offsetPoint(place,x*scale,z*scale)
  sky(scene,macro)
  const span=tiles.length ? clamp(grid.width*2.85,2150,6850) : 5200
  const limit=Math.min(1950,span*.39)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=tiles.length?2048:1024
  const ctx=canvas.getContext('2d')
  const base=document.createElement('canvas')
  const w=base.width=base.height=macro?352:96
  const pixels=base.getContext('2d')
  const img=pixels.createImageData(w,w)
  const grade=(c,s)=>clamp(c*s,0,255)
  for(let y=0;y<w;y++)for(let x=0;x<w;x++) {
    const {lat,lon}=pos(span*((x+.5)/w-.5),span*((y+.5)/w-.5))
    const water=relief.isWater(lat,lon)
    const rgb=water?0x30677c:relief.color(lat,lon)
    const i=4*(x+y*w)
    const bright=water ? 1 : macro ? .98 : 1.13
    img.data[i]=grade((rgb>>16)&255,bright)
    img.data[i+1]=grade((rgb>>8)&255,bright)
    img.data[i+2]=grade(rgb&255,bright)
    img.data[i+3]=255
  }
  pixels.putImageData(img,0,0)
  ctx.drawImage(base,0,0,canvas.width,canvas.height)
  if(tiles.length && relief.isWater(place.lat,place.lon)) {
    ctx.fillStyle='#999f7f'
    ctx.fillRect(0,0,canvas.width,canvas.height)
  }
  const roads=tiles.length?drawStreets(canvas,tiles,span):0
  const texture=new CanvasTexture(canvas)
  texture.anisotropy=4
  texture.colorSpace=SRGBColorSpace
  const n=192
  const groundMesh=new PlaneGeometry(span,span,n,n)
  groundMesh.rotateX(-Math.PI/2)
  const attr=groundMesh.attributes.position
  const elevations=new Float32Array((n+1)**2)
  let lowest=Infinity
  for(let i=0;i<attr.count;i++) {
    const x=attr.getX(i),z=attr.getZ(i)
    let h=dem?.(x,z)
    if(!Number.isFinite(h)) {
      const p=pos(x,z)
      h=relief.height(p.lat,p.lon)
    }
    elevations[i]=macro?h/7:h
    lowest=Math.min(lowest,elevations[i])
  }
  // Keep the whole relief above the flight floor, including deep valleys.
  for(let i=0;i<attr.count;i++) {
    elevations[i]+=65-lowest
    attr.setY(i,elevations[i])
  }
  groundMesh.computeVertexNormals()
  const ground=new Mesh(groundMesh,new MeshLambertMaterial({map:texture,side:DoubleSide}))
  scene.add(ground)
  const sample=(a,b)=>elevations[b*(n+1)+a]
  function terrainHeight(x,z) {
    const u=clamp((x/span+.5)*n,0,n-.001),v=clamp((z/span+.5)*n,0,n-.001)
    const i=Math.floor(u),j=Math.floor(v)
    return lerp(lerp(sample(i,j),sample(i+1,j),u-i),lerp(sample(i,j+1),sample(i+1,j+1),u-i),v-j)
  }
  // Continue the horizon beyond the detailed area, and fade it into the haze.
  const extension=new Mesh(new PlaneGeometry(14000,14000),new MeshLambertMaterial({color:0x84927b}))
  extension.rotation.x=-Math.PI/2
  extension.position.y=-100
  scene.add(extension)
  const exclusions=[]
  if(!macro) for(const site of landmarks) {
    const x=wrapLongitude(site.lon-place.lon)*111319.49*Math.cos(place.lat*Math.PI/180)
    const z=(place.lat-site.lat)*111319.49
    if(Math.max(Math.abs(x),Math.abs(z))>Math.min(span*.47,2200)) continue
    exclusions.push({x,z,radius:site.radius})
    const model=createLandmark(site)
    model.position.set(x,terrainHeight(x,z),z)
    scene.add(model)
  }
  const buildings=tiles.length?addBuildings(scene,tiles,terrainHeight,exclusions):0
  const height=focus ? clamp(.86*place.height+75,98,1100) : macro?680:buildings?565:660
  const back=focus ? clamp(Math.max(place.height*1.85,place.radius*1.6),150,limit*.92) : Math.min(macro?600:490,limit*.65)
  const target=terrainHeight(0,0)+(focus?place.height*.38:0)
  // Approach a single offline tile along its longer visible diagonal.
  const tile=tiles.length===1?tiles[0]:null
  const yaw=place.bearing??(tile?Math.atan2(tile.x+tile.size/2,tile.z+tile.size/2):0)
  const x=Math.sin(yaw)*back,z=Math.cos(yaw)*back
  const y=Math.max(terrainHeight(0,0)+height,terrainHeight(x,z)+98)
  const pose={x,y,z,yaw,pitch:Math.min(-.39,-Math.atan2(y-target,back))}
  const detail=buildings?buildings.toLocaleString('en-US')+' buildings':roads?'Street map':macro?'Regional relief':dem?'Elevation map':'Regional terrain'
  const world={scene,terrainHeight,update(){},place,pose,limit,scale,detail,positionAt:pos,tiles:tiles.length,dem:!!dem}
  world.chart=await chartData(world,tiles,span,canvas)
  return world
}
