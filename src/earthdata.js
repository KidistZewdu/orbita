import { VectorTile } from '@mapbox/vector-tile'
import Pbf from 'pbf'

const tau=2*Math.PI, deg=Math.PI/180
const circumference=40075016.686
const n=2**14
const vectorBase='https://tiles.openfreemap.org/planet'
const demBase='https://s3.amazonaws.com/elevation-tiles-prod/terrarium'
let vectorSource, samples, extra

// The tile grid is Mercator. Never substitute a lower latitude at the poles.
export function localGrid(lat,lon) {
  const width=circumference*Math.cos(lat*deg)/n
  return {
    x:(lon+180)*n/360,
    y:n*(.5-Math.asinh(Math.tan(lat*deg))/tau),
    width,
  }
}

export const wrapLongitude=lon=>((lon+180)%360+360)%360-180
export function offsetPoint(origin,east,south) {
  const distance=Math.hypot(east,south)/(circumference/tau)
  if(!distance)return {lat:origin.lat,lon:wrapLongitude(origin.lon)}
  const angle=Math.atan2(east,-south)
  const lat0=origin.lat*deg
  const lat=Math.asin(Math.min(1,Math.max(-1,Math.sin(lat0)*Math.cos(distance)+
    Math.cos(lat0)*Math.sin(distance)*Math.cos(angle))))
  const lon=origin.lon+Math.atan2(Math.sin(angle)*Math.sin(distance),
    Math.cos(lat0)*Math.cos(distance)-Math.sin(lat0)*Math.cos(angle)*Math.sin(distance))/deg
  return {lat:lat/deg,lon:wrapLongitude(lon)}
}

export function parseCoordinates(text) {
  const found=text.trim().match(/^([+-]?\d{1,2}(?:\.\d+)?)\s*°?\s*([NS]?)\s*[,;\s]\s*([+-]?\d{1,3}(?:\.\d+)?)\s*°?\s*([WE]?)$/i)
  if (!found) return
  const directed=(value,dir)=>dir?Math.abs(Number(value))*(/[SW]/i.test(dir)?-1:1):Number(value)
  const lat=directed(found[1],found[2])
  const lon=directed(found[3],found[4])
  if (Math.abs(lat)<=90 && Math.abs(lon)<=180) return {lat,lon,name:'Pinned location',kind:'pin'}
}

async function get(url,signal) {
  const res=await fetch(url,{signal,referrerPolicy:'no-referrer',credentials:'omit'})
  if (!res.ok) throw new Error('Map data unavailable')
  return res
}

// Contact the geocoder only for an explicit search, never on a keystroke.
export async function searchMap(query,signal) {
  const params=new URLSearchParams({q:query,limit:9,lang:'en'})
  const res=await get('https://photon.komoot.io/api/?'+params,signal)
  const {features}=await res.json()
  return features.flatMap(({properties:p,geometry:g})=>{
    const [lon,lat]=g.coordinates
    if (!Number.isFinite(lon)||!Number.isFinite(lat)||Math.abs(lon)>180||Math.abs(lat)>90) return []
    const street=[p.housenumber,p.street].filter(Boolean).join(' ')
    return [{name:p.name||street||p.city||query,kind:'place',code:p.countrycode?.toUpperCase(),
      admin:[p.name&&street,p.city,p.state].filter(Boolean).join(', '),lat,lon}]
  })
}

async function openSamples(url) {
  const res=await fetch(url)
  const stream=res.body.pipeThrough(new DecompressionStream('gzip'))
  const all=new Uint8Array(await new Response(stream).arrayBuffer())
  const end=all.indexOf(10)
  const index=JSON.parse(new TextDecoder().decode(all.subarray(0,end)))
  return key=>{
    if (!index[key]) return
    const [start,count]=index[key]
    return all.subarray(end+1+start,end+1+start+count)
  }
}

// Avoid loading both archives (or either one outside sample coverage).
const hubs=[[8332,6392],[9955,7779],[9614,6756]]
const centers=[[8296,5636],[4824,6157],[8186,5448],[10707,7006],[9608,6760],[15073,9831],
  [11743,6906],[14551,6452],[6225,9265],[8760,6088],[8298,5636],[4823,6159],[8761,6088],
  [6226,9263],[10709,7012],[11742,6905],[14549,6451]]
async function sampleTile(x,y) {
  if(hubs.some(([a,b])=>Math.abs(a-x)<=1&&Math.abs(b-y)<=1)) {
    extra??=openSamples('./atlas/extra.bin').catch(()=>()=>null)
    return (await extra)(x+'/'+y)
  }
  if(!centers.some(([a,b])=>a===x&&b===y))return null
  samples??=openSamples('./atlas/citytiles.bin').catch(()=>()=>null)
  return (await samples)(x+'/'+y)
}

async function getTemplate(signal) {
  if (vectorSource) return vectorSource
  const data=await (await get(vectorBase,signal)).json()
  const url=data.tiles[0]
  if (typeof url!=='string'||!url.startsWith(vectorBase+'/')) throw new Error('No vector tiles')
  return vectorSource=url
}

async function vectors(grid,signal) {
  const offline=window.orbitaOffline
  const template=offline?null:await getTemplate(signal).catch(()=>null)
  const indices=[0,-1,1]
  const tasks=[]
  for (const i of indices) for (const j of indices) {
    const tx=Math.floor(grid.x)+i,ty=Math.floor(grid.y)+j
    const x=(tx+n)%n
    if (ty<0||ty>=n) continue
    tasks.push((async()=>{
      let layers
      if (template) {
        const url=template.replace('{z}',14).replace('{x}',x).replace('{y}',ty)
        try {
          const bytes=await (await get(url,signal)).arrayBuffer()
          layers=new VectorTile(new Pbf(new Uint8Array(bytes))).layers
        } catch { /* Try the local sample below. */ }
      }
      if (!layers || !Object.keys(layers).length) {
        const raw=await sampleTile(x,ty)
        if(!raw?.length)return null
        layers=new VectorTile(new Pbf(raw)).layers
      }
      return {x:(tx-grid.x)*grid.width,z:(ty-grid.y)*grid.width,
        size:grid.width,layers,central:i===0&&j===0}
    })().catch(()=>null))
  }
  const tiles=(await Promise.all(tasks)).filter(Boolean)
  return tiles.some(t=>t.central)?tiles:[]
}

// Decode a small window of Terrarium heights in metres. Each tile contains
// 256² RGB samples. Interpolate across shared edges to avoid visible seams.
async function elevation(grid,signal) {
  const cx=grid.x/4, cy=grid.y/4
  const ox=Math.floor(cx-.5), oy=Math.floor(cy-.5)
  const heights=new Map()
  const jobs=[]
  for(let x=ox;x<=ox+1;x++) for(let y=oy;y<=oy+1;y++) jobs.push((async()=>{
    const response=await get(demBase+'/12/'+((x+4096)%4096)+'/'+y+'.png',signal)
    const image=await createImageBitmap(await response.blob(),{colorSpaceConversion:'none'})
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=256
    const context=canvas.getContext('2d')
    context.drawImage(image,0,0)
    image.close()
    const data=context.getImageData(0,0,256,256).data
    const block=new Float32Array(65536)
    for(let i=0;i<block.length;i++) {
      const h=data[4*i]*256+data[4*i+1]+data[4*i+2]/256-32768
      block[i]=h<0||h>8990?0:h
    }
    heights.set(x+4096*y,block)
  })())
  await Promise.allSettled(jobs)
  if(!heights.has(Math.floor(cx)+4096*Math.floor(cy))) return null
  function read(x,y) {
    return heights.get((x>>8)+4096*(y>>8))?.[(x&255)+(y&255)*256]
  }
  const sample=(x,z)=>{
    const u=cx*256+64*x/grid.width-.5,v=cy*256+64*z/grid.width-.5
    const i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j
    const a=read(i,j),b=read(i+1,j),c=read(i,j+1),d=read(i+1,j+1)
    return ((1-s)*a+s*b)*(1-t)+((1-s)*c+s*d)*t
  }
  return Number.isFinite(sample(0,0))?sample:null
}

export async function mapData(place,signal) {
  if(Math.abs(place.lat)>85) return {tiles:[],dem:null}
  const grid=localGrid(place.lat,place.lon)
  const deadline=AbortSignal.timeout(5200)
  const combined=AbortSignal.any([deadline,signal])
  const [tiles,dem]=await Promise.all([
    vectors(grid,combined).catch(()=>[]),
    window.orbitaOffline?null:elevation(grid,combined).catch(()=>null),
  ])
  if(signal.aborted) throw new DOMException('Trip canceled','AbortError')
  return {tiles,dem,grid}
}
