import { wrapLongitude } from './earthdata.js'

// OpenMapTiles classes. Subclasses are more specific, e.g. a bus station
// versus an ordinary stop, or an entire hospital versus a clinic.
const poiTypes = new Map()
function category(kind, priority, classes) {
  for (const key of classes.split(' ')) poiTypes.set(key, {kind, priority})
}
category('sight', 85, 'castle monument museum aquarium zoo theme_park')
category('sight', 78, 'attraction stadium theatre viewpoint ruins historic_site')
category('sight', 63, 'art_gallery place_of_worship cinema')
category('sight', 46, 'artwork art')
category('transit', 79, 'railway station subway bus_station ferry_terminal airport')
category('transit', 65, 'tram_stop harbor aerialway')
category('transit', 43, 'bus bus_stop')
category('park', 74, 'park garden national_park nature_reserve')
category('park', 48, 'playground dog_park water_park')
category('food', 42, 'restaurant cafe bakery bar fast_food ice_cream beer pub')
category('health', 70, 'hospital')
category('health', 46, 'clinic pharmacy doctors dentist veterinary')
category('shop', 59, 'mall department_store marketplace supermarket')
category('shop', 38, 'shop grocery clothing_store alcohol_shop books butcher')
category('other', 66, 'town_hall university college library')
category('other', 50, 'school lodging police sports_centre bank post fire_station')
category('other', 36, 'fuel bicycle_rental parking')

const roads = {
  motorway:77, trunk:76, primary:74, secondary:69, tertiary:62,
  minor:54, service:39, path:32, track:32,
}
const areas = {city:92, town:89, village:85, suburb:82, quarter:77, neighbourhood:70}

function nameOf(p, road) {
  for (const value of [p['name:en'], p.name_en, p.name, p.name_int, p['name:latin'],
    p['name:nonlatin'], road && p.ref]) {
    if (typeof value !== 'string') continue
    const name = value.replace(/\s+/gu, ' ').trim()
    if (/\p{L}/u.test(name) || (road && /\p{N}/u.test(name))) return name
  }
}

// Locate the halfway point along a polyline, not the chord between its ends.
// A divided or clipped road can contain multiple disconnected polylines.
function lineAnchor(line) {
  let length = 0
  for (let i=1; i<line.length; i++) {
    length += Math.hypot(line[i].x-line[i-1].x, line[i].y-line[i-1].y)
  }
  let remaining = length / 2
  for (let i=1; i<line.length; i++) {
    const a=line[i-1], dx=line[i].x-a.x, dy=line[i].y-a.y
    const step=Math.hypot(dx,dy)
    if (step && remaining<=step) {
      return {x:a.x+dx*remaining/step, y:a.y+dy*remaining/step, angle:Math.atan2(dy,dx), length}
    }
    remaining-=step
  }
}

function classify(layer,p) {
  const key=p.class
  if (layer==='poi') {
    if (p.indoor===1 || p.level>0) return
    return poiTypes.get(p.subclass) || poiTypes.get(key)
  }
  if (layer==='place') return {kind:'area', priority:areas[key] ?? 65}
  if (layer==='water_name') return {kind:'area', priority:60}
  if (layer==='mountain_peak') return {kind:'sight', priority:70}
  if (layer==='aerodrome_label') return {kind:'transit', priority:85}
  if (layer==='park') {
    return /historic|monument/i.test(key) ? {kind:'sight', priority:74} : {kind:'park', priority:71}
  }
  if (p.subclass==='corridor' || p.indoor===1 || p.layer<0 || p.brunnel==='tunnel') return
  if (Object.hasOwn(roads,key)) {
    return {kind:'road', priority:roads[key]}
  }
}

const layers = ['place','poi','transportation_name','park','water_name','mountain_peak','aerodrome_label']
const budget = {landmark:8, area:36, sight:68, transit:42, road:160, park:36, food:58, health:22, shop:36, other:30}
const byScore = (a,b) => b.score-a.score

function choose(candidates) {
  // Buffered tiles repeat labels. Merge nearby versions but keep distant
  // branches of a business, and repeat long streets at useful intervals.
  const names=new Map(), density=new Map(), unique=[]
  for (const candidate of candidates.sort(byScore)) {
    const {name,x,z,kind}=candidate.label
    const keys=[name]
    if (candidate.local && candidate.local!==name) keys.push(candidate.local)
    const matches=keys.map(alias=>{
      const key=alias.normalize('NFKC').toLowerCase().replace(/[\p{P}\s]/gu,'')
      if (!names.has(key)) names.set(key,[])
      return names.get(key)
    })
    const radius=kind==='road' ? 880 : kind==='area' ? 450 : 140
    // A station is often named for a district several blocks away.
    const duplicate=p=>p.kind==='landmark' || Math.hypot(p.x-x,p.z-z)<(p.kind===kind?radius:60)
    if (matches.some(list=>list.some(duplicate))) continue
    for (const list of matches) list.push(candidate.label)

    // Spread candidates around the flight area instead of spending the
    // entire budget on the densest block of the starting neighbourhood.
    const cell=kind+':'+Math.floor(x/240)+':'+Math.floor(z/240)
    const count=density.get(cell) || 0
    candidate.score-=count*6
    density.set(cell,count+1)
    unique.push(candidate)
  }
  const quota={...budget}, chosen=[], spare=[]
  for (const {label} of unique.sort(byScore)) {
    if (quota[label.kind]>0) {
      quota[label.kind]--
      chosen.push(label)
    } else if (spare.length<500) spare.push(label)
  }
  chosen.push(...spare.slice(0,500-chosen.length))
  return chosen.sort((a,b)=>b.priority-a.priority || Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z))
}

// Local metres, east +X and south +Z, matching the street texture and models.
// Higher priority wins collisions. Road angles run from +X toward +Z in radians.
export function collectLabels(tiles, place, landmarks=[]) {
  const candidates=[]
  const span=tiles.length ? Math.max(2150,Math.min(6850,tiles[0].size*2.85)) : 5200
  const east=111319.49*Math.cos(place.lat*Math.PI/180)
  for (const site of landmarks) {
    const x=wrapLongitude(site.lon-place.lon)*east, z=(place.lat-site.lat)*111319.49
    if (Math.max(Math.abs(x),Math.abs(z))>Math.min(2200,span*.47)) continue
    const label={name:site.name, x, z, kind:'landmark', priority:100, height:site.height}
    candidates.push({label,score:100})
  }

  for (const layerName of layers) {
    const seen=new Set()
    for (const tile of tiles) {
      const layer=tile.layers[layerName]
      if (!layer) continue
      for (let i=0; i<layer.length; i++) {
        const f=layer.feature(i), p=f.properties
        // Park polygons are clipped to each tile. Use their actual label
        // points, and ignore the unlabelled shapes and motorway exit nodes.
        if (f.type===3 || (layerName==='transportation_name' && f.type!==2)) continue
        if (f.type===1 && f.id && seen.has(f.id)) continue
        const style=classify(layerName,p)
        if (!style) continue
        const name=nameOf(p,style.kind==='road')
        if (!name) continue
        if (f.type===1 && f.id) seen.add(f.id)
        const unit=tile.size/(f.extent || layer.extent)
        const rank=Math.min(7,Math.log2(Math.max(1,p.rank || 1)))
        // Broadly translated sights stand out in busy tourist areas that
        // contain many other features tagged as attractions.
        const translations=style.kind==='sight' ? Object.keys(p).filter(k=>/^name:[a-z]{2,3}$/.test(k)).length : 0
        const priority=Math.round(style.priority-rank+Math.min(10,translations*.7))
        for (const geometry of f.loadGeometry()) {
          const point=f.type===1 ? geometry[0] : lineAnchor(geometry)
          if (!point) continue
          const x=tile.x+point.x*unit, z=tile.z+point.y*unit
          const distance=Math.hypot(x,z)
          if (distance>2650 || Math.max(Math.abs(x),Math.abs(z))>span/2) continue
          const label={name,x,z,kind:style.kind,priority}
          let score=priority-distance*.022
          if (style.kind==='road') {
            label.angle=point.angle
            score+=Math.min(8,point.length*unit/75)
          }
          candidates.push({label,score,local:typeof p.name==='string' ? p.name : null})
        }
      }
    }
  }
  return choose(candidates)
}
