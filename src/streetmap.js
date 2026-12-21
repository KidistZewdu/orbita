// Ground materials are ordered from large land-use zones to small details.
// Colors are sRGB, before terrain lighting and building shadows.
const materials = {
  city: 0xa8a391, industry: 0x948f84, yard: 0xb6ad96,
  park: 0x738948, meadow: 0x91a35e, pasture: 0x9f9c5e,
  field: 0xb29e65, grain: 0xc0ab76, orchard: 0x758644,
  grass: 0x82974f, scrub: 0x697c43, wood: 0x3b603b, marsh: 0x617c60,
  stone: 0x9f9482, snow: 0xd4d8ce, sand: 0xd6bd8e,
  court: 0x588669, clay: 0xa57459, paving: 0xbdb5a3, apron: 0x8d8c84,
  river: 0x306775, lake: 0x2c6c80, ocean: 0x1c526c,
}

const ground = {
  residential:'city', commercial:'city', retail:'city', industrial:'industry',
  railway:'industry', quarry:'stone', construction:'yard', school:'yard',
  kindergarten:'yard', university:'yard', college:'yard', hospital:'yard',
  park:'park', recreation_ground:'park', cemetery:'park', garden:'park', zoo:'park',
  national_park:'park', nature_reserve:'park', conservation:'park',
  grass:'grass', meadow:'meadow', grassland:'meadow', golf_course:'grass',
  scrub:'scrub', heath:'scrub', wood:'wood', forest:'wood', wetland:'marsh',
  sand:'sand', beach:'sand', dune:'sand', rock:'stone', bare_rock:'stone', scree:'stone',
  glacier:'snow', ice:'snow', orchard:'orchard', vineyard:'orchard',
  farmland:'field', farm:'field', pitch:'court', track:'clay', playground:'clay',
  parking:'apron', aerodrome:'apron', bus_station:'apron', garages:'apron',
}

// Periodic grain in canvas space keeps the same phase across every tile edge.
function textures(ctx) {
  const cache = new Map()
  const side = 256
  let seed = 382134
  const noise = Float32Array.from({length:side*side}, () => (seed=seed*16807%2147483647)/2147483647-.5)
  const at = (x,y) => noise[(y&255)*side+(x&255)]
  function sample(x,y,n) {
    const u=x%n/n, v=y%n/n
    x-=x%n
    y-=y%n
    return ((1-u)*at(x,y)+u*at(x+n,y))*(1-v) + ((1-u)*at(x,y+n)+u*at(x+n,y+n))*v
  }
  const variation = noise.map((v,i) => {
    const x=i%side, y=i>>8
    return 22*v + 18*sample(x,y,4) + 16*sample(x,y,32)
  })
  return key => {
    if (cache.has(key)) return cache.get(key)
    const base=materials[key]
    const tile=typeof OffscreenCanvas==='function' ? new OffscreenCanvas(side,side) : document.createElement('canvas')
    tile.width=tile.height=side
    const paint=tile.getContext('2d'), image=paint.createImageData(side,side)
    const water=key==='lake'||key==='river'||key==='ocean'
    const trees=key==='wood'||key==='scrub'
    const rows=key==='orchard'||key==='field'||key==='grain'
    for (let i=0;i<variation.length;i++) {
      const x=i%side, y=i>>8
      let v=variation[i]
      if (water) v=sample(x,y*6,16)*13 + v*.28
      if (trees) v=sample(x,y,2)*65 + v*.96
      if (rows) v+=((x+y)&3)===0 ? -10 : 2
      const p=i*4
      image.data[p]=(base>>16)+v
      image.data[p+1]=((base>>8)&255)+v
      image.data[p+2]=(base&255)+v
      image.data[p+3]=255
    }
    paint.putImageData(image,0,0)
    const pattern=ctx.createPattern(tile,'repeat')
    cache.set(key,pattern)
    return pattern
  }
}

// Paved width in meters for two-way and divided carriageways respectively.
const widths = {
  track:[4,4], service:[5,4.5], minor:[7.6,6], tertiary:[9,7],
  secondary:[11.5,8], primary:[14,10], trunk:[16,11], motorway:[21,13],
}

function paintTile(ctx, tile, scale, texture, bounds) {
  const {x,z,size,layers}=tile
  const dx=x*scale+ctx.canvas.width/2
  const dy=z*scale+ctx.canvas.height/2
  const paths=new Map()
  let roads=0
  function add(feature, key, road=false) {
    const step=size*scale/feature.extent
    let path=paths.get(key)
    for (const line of feature.loadGeometry()) {
      if (line.length<2) continue
      if (road) {
        let x0=Infinity, y0=Infinity, x1=-Infinity, y1=-Infinity
        for (const point of line) {
          x0=Math.min(x0,point.x); y0=Math.min(y0,point.y)
          x1=Math.max(x1,point.x); y1=Math.max(y1,point.y)
        }
        if (dx+x1*step<bounds.left || dy+y1*step<bounds.top ||
            dx+x0*step>bounds.right || dy+y0*step>bounds.bottom) continue
        roads++
      }
      if (!path) paths.set(key,path=new Path2D())
      path.moveTo(dx+line[0].x*step,dy+line[0].y*step)
      for(let i=1;i<line.length;i++) path.lineTo(dx+line[i].x*step,dy+line[i].y*step)
      if(feature.type===3) path.closePath()
    }
  }
  for (const name of ['park','landuse','landcover','waterway','water','aeroway','transportation']) {
    const layer=layers[name]
    if (!layer) continue
    for (let i=0;i<layer.length;i++) {
      const f=layer.feature(i), p=f.properties, c=p.class, sub=p.subclass
      if (f.type<2 || p.brunnel==='tunnel' || p.indoor===1 || p.level<0) continue
      if (name==='transportation') {
        if (p.layer<0 || sub==='corridor' || (sub==='subway' && !(p.layer>0))) continue
        const bridge=p.brunnel==='bridge'||p.layer>0
        const prefix=bridge?'over:':'ground:'
        if (f.type===3) add(f,c==='bridge'?'deck':c==='pier'?'pier':'paving')
        else if (c==='rail' || c==='transit') add(f,prefix+'rail')
        else if (c==='pier') add(f,'jetty')
        else if (c==='path') add(f,bridge?'footbridge':sub==='pedestrian'?'plaza':'trail')
        else if (Object.hasOwn(widths,c)) {
          const kind=p.surface==='unpaved'?'track':p.ramp?'service':c
          add(f,prefix+kind+(p.oneway?1:0),true)
        }
      } else if (name==='aeroway') {
        if (f.type===3) add(f,'apron')
        else if (c==='runway'||c==='taxiway') add(f,c)
      } else if (name==='water') {
        add(f,c==='ocean'?'ocean':c==='river'||c==='canal'?'river':'lake')
      } else if (name==='waterway') {
        add(f,c==='river'||c==='canal'?'channel':'stream')
      } else if (f.type===3) {
        let key=ground[sub] || ground[c]
        if (key==='field') key=['pasture','field','grain'][Math.abs(f.id||0)%3]
        if (key) add(f,key)
      }
    }
  }

  function fill(key, color) {
    if (!paths.has(key)) return
    ctx.fillStyle=color || texture(key)
    ctx.fill(paths.get(key))
  }
  function stroke(key, color, width, dash) {
    if (!paths.has(key)) return
    ctx.strokeStyle=color
    ctx.lineWidth=width*scale
    if (dash) {
      ctx.lineCap='butt'
      ctx.setLineDash(dash.map(d=>d*scale))
    }
    ctx.stroke(paths.get(key))
    if (dash) { ctx.setLineDash([]); ctx.lineCap='round' }
  }

  for (const key of Object.keys(materials)) {
    if (key==='river'||key==='lake'||key==='ocean') continue
    fill(key)
  }
  stroke('plaza','#bdb6a2',5)
  stroke('trail','#b9b09a',2.5)
  stroke('stream','#47797c',3)
  stroke('channel','#306775',9)
  for (const key of ['river','lake','ocean']) {
    stroke(key,'#635f4d',4)
    fill(key)
    stroke(key,'#84b8ac55',10)
    stroke(key,'#c2ccb175',2)
  }
  fill('pier','#95866d')
  stroke('jetty','#9e9682',5)
  stroke('taxiway','#62645f',19)
  stroke('taxiway','#e8c974',.7)
  stroke('runway','#aaa591',49)
  stroke('runway','#505254',44)
  stroke('runway','#eeeee4',1.8,[27,18])

  for (const prefix of ['ground:','over:']) {
    if (prefix==='over:') {
      stroke('deck','#34393888',5)
      fill('deck','#aca897')
      stroke('footbridge','#494a40',5)
      stroke('footbridge','#c8bda7',3.5)
    }
    // Draw casings as a pass so intersections remain continuous.
    const streets=[]
    for (const [kind,pair] of Object.entries(widths)) {
      for(let i=0;i<2;i++) {
        const key=prefix+kind+i
        if (!paths.has(key)) continue
        const width=pair[i]
        if (prefix==='over:') stroke(key,'#26333399',width+6)
        stroke(key,kind==='track'?'#73684b':'#c6bead',width+3)
        stroke(key,'#343b3c',width+1)
        streets.push({key,kind,width})
      }
    }
    for (const {key,kind,width} of streets) {
      stroke(key,kind==='track'?'#ac9470':width<8?'#656665':'#515457',width)
    }
    for (const {key,width} of streets) {
      if(width>=8) stroke(key,'#e1dac3',.85,[5,7])
    }
    const rail=prefix+'rail'
    stroke(rail,'#574f43',5)
    stroke(rail,'#aaa392',2.8)
    stroke(rail,'#564f47',1.6)
    stroke(rail,'#776858',4,[1,3])
  }
  return roads
}

export function drawStreets(canvas, tiles, span) {
  if (!tiles.length) return 0
  const ctx=canvas.getContext('2d'), scale=canvas.width/span
  const texture=textures(ctx)
  let roads=0
  ctx.save()
  ctx.setTransform(1,0,0,1,0,0)
  ctx.lineJoin=ctx.lineCap='round'
  for (const tile of tiles) {
    const {x,z,size}=tile
    // OpenMapTiles includes geometry beyond the tile. Clip the buffered paths
    // at shared integer pixel boundaries, avoiding seams and double painting.
    const left=Math.max(0,Math.round((x+span/2)*scale))
    const top=Math.max(0,Math.round((z+span/2)*scale))
    const right=Math.min(canvas.width,Math.round((x+size+span/2)*scale))
    const bottom=Math.min(canvas.height,Math.round((z+size+span/2)*scale))
    if (right<=left || bottom<=top) continue
    ctx.save()
    ctx.beginPath()
    ctx.rect(left,top,right-left,bottom-top)
    ctx.clip()
    roads+=paintTile(ctx,tile,scale,texture,{left,top,right,bottom})
    ctx.restore()
  }
  ctx.restore()
  return roads
}
