// Draw polygons in back-to-front order. The palette leaves room for labels
// and moving markers composited above the map.
const land = '#edf0f3'
const water = '#89cff8'
const areas = {
  reserve:'#dceedd', business:'#f5eee3', industrial:'#e7e7ee', education:'#f3ede0',
  hospital:'#f9e5e7', field:'#e5efd6', sand:'#faedce', rock:'#e2e2e1',
  park:'#bdedce', grass:'#ccefd2', forest:'#a4dfbe', wetland:'#b2e5da',
  pitch:'#a6dfc9', track:'#f2d7c6', square:'#f6f6f5', apron:'#dde4ee',
}
const landUses = {
  national_park:'reserve', nature_reserve:'reserve', conservation:'reserve',
  commercial:'business', retail:'business', industrial:'industrial', military:'industrial',
  railway:'industrial', school:'education', kindergarten:'education', university:'education',
  college:'education', library:'education', hospital:'hospital', farmland:'field', orchard:'field',
  sand:'sand', beach:'sand', rock:'rock', bare_rock:'rock', scree:'rock',
  park:'park', cemetery:'park', garden:'park', recreation_ground:'park', theme_park:'park',
  golf_course:'park', zoo:'park', village_green:'park', grass:'grass', meadow:'grass',
  wood:'forest', forest:'forest', scrub:'forest', wetland:'wetland', stadium:'pitch',
  pitch:'pitch', track:'track', playground:'track', parking:'apron', garages:'apron',
  bus_station:'apron', aerodrome:'apron',
}

// width in meters, minimum screen width, road surface, casing
const streets = {
  track:    [3.2,1.5,'#fffdf9','#d3d5d2'],
  service:  [4.8,2.1,'#ffffff','#d3d9df'],
  minor:    [8.5,3.3,'#ffffff','#c2cbd4'],
  tertiary: [10.5,4.1,'#ffffff','#bcc6d0'],
  secondary:[13,5,'#fff8dc','#d4c9ae'],
  primary:  [16,6,'#ffdf86','#e6b352'],
  trunk:    [18,6.6,'#ffd46b','#e8a449'],
  motorway: [21,7.1,'#ffc75d','#e79c44'],
}

function style(layer,f) {
  const p=f.properties, c=p.class, sub=p.subclass
  if(f.type<2||p.indoor===1||p.level<0||sub==='corridor')return
  const tunnel=p.brunnel==='tunnel'||p.layer<0
  const bridge=p.brunnel==='bridge'||p.layer>0
  if(layer==='transportation') {
    if(tunnel)return c==='motorway'||c==='trunk'||c==='primary'?'tunnel':null
    if(f.type===3)return c==='bridge'?'deck':c==='pier'?'pier':'square'
    const level=bridge?'up:':'at:'
    if(c==='rail'||c==='transit')return sub!=='subway'||bridge?level+'rail':null
    if(c==='ferry')return 'ferry'
    if(c==='pier')return 'jetty'
    if(c==='path')return bridge?'footbridge':sub==='pedestrian'?'walk':'path'
    if(Object.hasOwn(streets,c)) {
      const narrow=p.ramp||p.oneway
      return level+c+(narrow?'1':'0')
    }
    return
  }
  if(tunnel)return
  if(layer==='building')return f.type===3&&!p.hide_3d?'building':null
  if(layer==='water')return 'water'
  if(layer==='waterway')return c==='river'||c==='canal'?'channel':'stream'
  if(layer==='aeroway')return f.type===3?'apron':c==='runway'||c==='taxiway'?c:null
  if(f.type===3)return landUses[sub]||landUses[c]
}

// OpenFreeMap supplies a buffer around each vector tile. Extend paths into
// this buffer for continuous curves, then clip painting to the tile itself.
function tilePaths(tile,x,y,size) {
  const paths=new Map()
  for(const name of ['park','landuse','landcover','aeroway','waterway','water','building','transportation']) {
    const layer=tile.layers[name]
    if(!layer)continue
    for(let i=0;i<layer.length;i++) {
      const f=layer.feature(i)
      const key=style(name,f)
      if(!key)continue
      let path=paths.get(key)
      if(!path) {
        path=new Path2D()
        paths.set(key,path)
      }
      const step=size/(f.extent||layer.extent||4096)
      for(const line of f.loadGeometry()) {
        if(line.length<2)continue
        path.moveTo(x+step*line[0].x,y+step*line[0].y)
        for(let j=1;j<line.length;j++)path.lineTo(x+step*line[j].x,y+step*line[j].y)
        if(f.type===3)path.closePath()
      }
    }
  }
  return paths
}

function paint(ctx,paths,scale) {
  function fill(key,color) {
    const path=paths.get(key)
    if(!path)return
    ctx.fillStyle=color
    ctx.fill(path)
  }
  function line(key,color,width,dashes) {
    const path=paths.get(key)
    if(!path)return
    ctx.strokeStyle=color
    ctx.lineWidth=width
    if(dashes) {
      ctx.lineCap='butt'
      ctx.setLineDash(dashes)
    }
    ctx.stroke(path)
    if(dashes) {
      ctx.lineCap='round'
      ctx.setLineDash([])
    }
  }
  for(const [key,color] of Object.entries(areas))fill(key,color)
  line('taxiway','#c0ccd8',Math.max(5,scale*15))
  line('runway','#b1bfce',Math.max(10,scale*40))
  line('runway','#ffffff',1.3,[9,6])
  line('stream',water,Math.max(1.5,scale*3.5))
  line('channel',water,Math.max(3.5,scale*9))
  line('water','#70bfe9',1.6)
  fill('water',water)
  line('ferry','#449ed6',1.6,[6,4])
  fill('pier',land)
  line('jetty',land,Math.max(2.5,scale*5))
  fill('building','#d6dce2')
  line('path','#ffffff',Math.max(1,scale*2.1))
  line('walk','#fffdfa',Math.max(1.9,scale*4.3))
  line('tunnel','#dfc68e',Math.max(2.7,scale*6),[6,4])
  for(const level of ['at:','up:']) {
    const over=level==='up:'
    if(over) {
      line('deck','#aebfc9',2)
      fill('deck','#e5eaee')
      line('footbridge','#aec1cf',Math.max(3,scale*6))
      line('footbridge','#ffffff',Math.max(1.5,scale*3.3))
    }
    // All casings precede all fills at a given elevation. This keeps
    // intersections open while leaving an unbroken rim on overpasses.
    const surfaces=[]
    for(const [key,[meters,min,color,rim]] of Object.entries(streets)) {
      for(let lane=0;lane<=1;lane++) {
        const id=level+key+lane
        if(!paths.has(id))continue
        const width=Math.max(min,meters*scale)*(lane ? .74 : 1)
        const border=Math.max(1.3,Math.min(2.4,width*.28))
        if(over)line(id,'#acbdc9',width+border+1.5)
        line(id,rim,width+border)
        surfaces.push([id,color,width])
      }
    }
    for(const [id,color,width] of surfaces)line(id,color,width)
    line(level+'rail','#a7b0bf',Math.max(2,scale*4.2))
    line(level+'rail','#fafbfc',Math.max(1,scale*2.1),[5,4])
  }
}

export function drawMapArt(ctx,tiles,span,cx=0,cz=0) {
  if(!tiles.length||!(span>0))return
  const width=ctx.canvas.width,height=ctx.canvas.height
  const scale=width/span
  ctx.save()
  ctx.setTransform(1,0,0,1,0,0)
  ctx.globalAlpha=1
  ctx.globalCompositeOperation='source-over'
  ctx.lineCap=ctx.lineJoin='round'
  ctx.setLineDash([])
  for(const tile of tiles) {
    const x=width*.5+(tile.x-cx)*scale,y=height*.5+(tile.z-cz)*scale,size=tile.size*scale
    const left=Math.max(0,Math.round(x)),top=Math.max(0,Math.round(y))
    const right=Math.min(width,Math.round(x+size)),bottom=Math.min(height,Math.round(y+size))
    if(left>=right||top>=bottom)continue
    const paths=tilePaths(tile,x,y,size)
    ctx.save()
    const clip=new Path2D()
    clip.rect(left,top,right-left,bottom-top)
    ctx.clip(clip)
    ctx.fillStyle=land
    ctx.fillRect(left,top,right-left,bottom-top)
    paint(ctx,paths,scale)
    ctx.restore()
  }
  ctx.restore()
}
