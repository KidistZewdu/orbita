import {
  BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, IcosahedronGeometry,
  InstancedMesh, Matrix4, MeshBasicMaterial, MeshLambertMaterial, Vector3,
} from 'three'

const tau = 2 * Math.PI
const polar = ([x,y,z], radius, angle) => [x + radius*Math.cos(angle), y, z + radius*Math.sin(angle)]

// Each species is a single, vertex-coloured template. Baking the shade beneath
// leaves into the template keeps the forests inexpensive to render in flight.
function model() {
  const positions = [], colors = []
  function tri(a,b,c,tint) {
    positions.push(...a,...b,...c)
    const color = new Color(tint)
    for (let i = 0; i < 3; i++) colors.push(color.r,color.g,color.b)
  }
  function quad(a,b,c,d,tint) {
    tri(a,b,c,tint)
    tri(a,c,d,tint)
  }
  function stem(points, radii, tint, sides = 5) {
    const circle = (p,r) => Array.from({length:sides}, (_,i) => polar(p,r,i*tau/sides))
    let start = circle(points[0], radii[0])
    for (let j = 1; j < points.length; j++) {
      const end = circle(points[j],radii[j])
      for (let k = 0; k < sides; k++) {
        const n = (k+1)%sides
        quad(start[k],end[k],end[n],start[n],Array.isArray(tint) ? tint[j-1] : tint)
      }
      start = end
    }
  }
  function build() {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
    geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
    geometry.computeVertexNormals()
    return geometry
  }
  return { tri, quad, stem, build }
}

function palm() {
  const { tri, quad, stem, build } = model()
  stem([[0,-1.6,0],[.4,1,0],[1.8,5,0],[2.7,9,0],[2.9,11.5,0]],
    [.46,.34,.25,.21,.32],[0x67523c,0x896744,0xa78360,0x57472c],6)
  // Each frond has a folded midrib, serrated edges and a drooping tip.
  for (let i = 0; i < 12; i++) {
    const a = 2.4*i, length = 5.7-i*.18
    const tint = [0x49832e,0x589031,0x338442,0x729f32][i%4]
    const ridge = t => polar([2.9,11.55 + t*(3.7+i*.25) - t*t*(6.5-i*.36),0],t*length,a)
    let start = ridge(0)
    for (let j = 1; j <= 4; j++) {
      const end = ridge(j/4)
      for (const side of [-1,1]) {
        const edge = t => {
          const p = polar(ridge(t),Math.sin(t*Math.PI)*.78,a+side*Math.PI/2)
          p[1] -= .35
          return p
        }
        const left = edge((j-1)/4+.08)
        const right = edge(j/4+.025)
        if (j === 1) tri(start,end,right,tint)
        else if (j === 4) tri(start,end,left,tint)
        else quad(start,end,right,left,tint)
      }
      start = end
    }
  }
  return build()
}

function pine() {
  const { tri, stem, build } = model()
  stem([[0,-1.5,0],[0,6,0]],[.52,.28],0x53382c)
  for (let i=0; i<3; i++) {
    const y = 2.2 + i*3.6, radius = 3.4-i*.6
    const base = Array.from({length:7}, (_,j) => polar([0,y+j%2*.65,0],radius*(1-.13*(j%2)),j*tau/7+i))
    for (let j=0; j<7; j++) {
      tri(base[j],[0,y+8.9,0],base[(j+1)%7],[0x204936,0x286246,0x3b774b][i])
      tri(base[j],base[(j+1)%7],[0,y-.5,0],0x142f26)
    }
  }
  return build()
}

function cactus() {
  const { tri, stem, build } = model()
  const green = 0x59824b
  stem([[0,-.8,0],[0,4.2,0],[0,6.7,0],[0,7,0]], [.38,.42,.32,.06],green,7)
  for (const s of [-1,1]) {
    const x = s*1.35, y = 2.8+s*.7
    stem([[0,y,0],[x*.7,y+.25,0],[x,y+.75,0],[x,y+2.3,0],[x,y+2.53,0]],
      [.28,.32,.32,.26,.05],0x6c955e)
    for(let i=0;i<5;i++) {
      const a = tau*i/5
      tri([x,y+2.42,0],polar([x,y+2.75,0],.19,a),polar([x,y+2.64,0],.2,a+1),0xff8937)
    }
  }
  return build()
}

function sailboat(stripe) {
  const { tri, quad, stem, build } = model()
  const hull = [[-1.45,6],[1.45,6],[2,2],[1.72,-3],[0,-8],[-1.72,-3],[-2,2]]
  const deck = hull.map(([x,z]) => [x,1.15,z])
  for (let i=0; i<deck.length; i++) {
    const a=deck[i], b=deck[(i+1)%deck.length]
    const bottom = p => [p[0]*.68,-.55,p[2]*.9]
    const rim = p => [p[0]*.93,.75,p[2]*.98]
    quad(a,b,rim(b),rim(a),0xe4e6df)
    quad(rim(a),rim(b),bottom(b),bottom(a),0x1d354e)
    tri(a,b,[0,1.15,0],0xb98554)
  }
  stem([[0,1,0],[0,15,0]],[.115,.065],0x314352)
  stem([[0,1,1],[0,2.1,1],[0,2.34,1]],[1.55,1.34,1.34],[0xe5e8ed,0x253f55],8)
  for (const s of [-1,1]) {
    const length = s>0 ? 5.6 : 7.2
    const sail = (u,v) => [
      (1-v) * (u*1.4 + Math.sin(u*Math.PI)*.82),
      2.6 + (s>0 ? 11.8 : 10.1)*v + u*(1-v)*.62,
      s*(.18+u*length*(1-v)),
    ]
    for (let i=0;i<4;i++) {
      for (let j=0;j<6;j++) {
        const u=i/4, v=j/6
        const tint = j===1 || (s===1 && j===5) ? stripe : 0xfff9e7
        quad(sail(u,v),sail(u+.25,v),sail(u+.25,v+1/6),sail(u,v+1/6),tint)
      }
    }
  }
  tri([0,15,0],[0,14.42,0],[1.8,14.7,.6],stripe)
  return build()
}

function shadowDisc() {
  const positions=[], colors=[]
  for(let i=0;i<7;i++) {
    const edge = j => polar([0,0,0],1,tau*j/7)
    positions.push(0,0,0,...edge(i+1),...edge(i))
    colors.push(0,0,0,.68, 0,0,0,0, 0,0,0,0)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new Float32BufferAttribute(colors,4))
  return geometry
}

function foliageClump() {
  const geometry = new IcosahedronGeometry(1)
  const p = geometry.attributes.position
  const colors = []
  for (let i=0; i<p.count; i++) {
    const y = p.getY(i)
    const brightness = .84 + .57*y
    colors.push(brightness*(1+y*.25),brightness,brightness*(1-y*.12))
  }
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
  return geometry
}

export function addScenery(scene, region, terrainHeight) {
  const group = new Group()
  group.name = 'Surface scenery'
  const island = region===0, alpine = region===1
  let seed = 89017 + region*457
  function random() {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const range = (lo,hi) => lo + random()*(hi-lo)
  const vary = (tint,lo=.72,hi=1.16) => new Color(tint).multiplyScalar(range(lo,hi))
  const diffuse = new MeshLambertMaterial({vertexColors:true, side:DoubleSide})
  const rock = new MeshLambertMaterial()
  const shade = new MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:DoubleSide})
  shade.forceSinglePass = true
  const batches = []
  function batch(geometry,material=diffuse) {
    const items=[]
    batches.push({geometry,material,items})
    return (x,y,z,w,h,d,tint,angle=random()*tau,normal) => {
      const matrix = new Matrix4().makeRotationY(angle)
      if (normal) {
        matrix.elements[1] = normal[0]
        matrix.elements[9] = normal[1]
      }
      matrix.scale(new Vector3(w,h,d)).setPosition(x,y,z)
      items.push({matrix,tint})
    }
  }
  const tree = batch(island ? palm() : alpine ? pine() : cactus())
  const clump = batch(new IcosahedronGeometry(1),rock)
  const shadow = batch(shadowDisc(),shade)
  const offset = 2
  function sample(x,z,min,max,slope) {
    const y = terrainHeight(x,z)
    if (y<min || y>max || Math.abs(x)>1440 || Math.abs(z)>1440) return
    const dx = (terrainHeight(x+offset,z)-terrainHeight(x-offset,z))/(2*offset)
    const dz = (terrainHeight(x,z+offset)-terrainHeight(x,z-offset))/(2*offset)
    if (dx*dx+dz*dz > slope*slope) return
    return {x,y,z,grade:[dx,dz]}
  }
  function base({x,y,z,grade},r) {
    shadow(x,y+.24,z,r,1,r,undefined,0,grade)
  }

  // Sample small groves rather than a regular grid. Favor the starting bay,
  // leaving the ridges and higher elevations sparsely populated.
  function scatter(count,altitude,maxSlope,spread,cluster,place) {
    let placed=0
    for (let n=0; n<count*20 && placed<count; n++) {
      const span=random()<.24 ? 1410 : random()<.55 ? 720 : 380
      const x=range(-span,span)
      const z=range(-span,span) - (span<1000 ? 120 : 0)
      const anchor=sample(x,z,...altitude,maxSlope)
      if (!anchor) continue
      const size=1 + Math.floor(random()*cluster)
      for (let j=0; j<size && placed<count; j++) {
        const s = j ? sample(x+range(-spread,spread),z+range(-spread,spread),...altitude,maxSlope) : anchor
        if (!s) continue
        place(s)
        placed++
      }
    }
  }
  const limits = island ? [1.3,38] : alpine ? [1.5,159] : [1.4,132]
  scatter(island ? 264 : alpine ? 2140 : 228,limits,island ? .53 : .84,
    island ? 24 : 56, alpine ? 34 : 9, point => {
      const {x,y,z}=point
      const size=range(.58,1.43)*(alpine ? 1-.32*y/160 : 1)
      const tint = alpine && random()<.26 ? 0xaad4f8 : 0xfffee9
      tree(x,y-.16,z,size,size*range(.86,1.21),size,vary(tint))
      base(point,size*(island ? 5 : alpine ? 5.2 : 2.5))
    })

  if (!alpine) {
    const bush = batch(foliageClump())
    const foliage = island ? [0x3e893a,0x7d9f3a,0x257443,0x428132] : [0x8a813b,0x526441,0x929047,0x5f693e]
    scatter(island ? 2880 : 1430, [island ? 4 : 1.2,206],.97,island ? 35 : 24, island ? 32 : 12, point => {
      const {x,y,z}=point
      const w = island ? range(2.5,7.1) : range(.65,2.8)
      const h = w*range(.6,1.52)
      const color = foliage[Math.floor(random()*foliage.length)]
      bush(x,y+h*.16,z,w,h,w*range(.72,1.31),vary(color))
      base(point,1.6*w)
    })
  }

  const stones = island ? 0x736b60 : alpine ? 0x89929c : 0xb26440
  scatter(island ? 215 : alpine ? 432 : 1170,[-1.2,260],1.18,15,7,point=>{
    const {x,y,z}=point
    const size=range(.7,island ? 4.7 : 7.8)
    clump(x,y,z,size,size*range(.6,1.35),size*range(.76,1.42),vary(stones,.53,1.3))
    base(point,size*1.5)
  })

  if (island) {
    const boats = [batch(sailboat(0xe05232)),batch(sailboat(0x198cac))]
    const taken = []
    for (let i=0;i<6;i++) {
      const span = [112,225,380,580,760,920][i]
      for(let j=0;j<100;j++) {
        const x=range(-span,span), z=range(-span,span*.43)
        if (taken.some(p=>Math.hypot(x-p.x,z-p.z)<125)) continue
        if ([[0,0],[12,0],[-12,0],[0,12],[0,-12]].some(([u,v])=>terrainHeight(x+u,z+v)>-1)) continue
        const size=range(1.08,1.55)
        boats[i%2](x,0,z,size,size,size,undefined,range(.67,1.49)*(i%2 ? 1 : -1))
        taken.push({x,z})
        break
      }
    }
    // Taller palms trace the two beaches at the bay entrance and the sandbar.
    const coast = []
    for (const [x0,z0,w,d,count] of [[-64,-45,50,84,18],[108,-54,43,74,18],[78,60,35,18,10]]) {
      for(let i=0,placed=0;i<500 && placed<count;i++) {
        const x=x0+range(-w,w), z=z0+range(-d,d)
        const point=sample(x,z,1.6,10,.55)
        if (!point || coast.some(p=>Math.hypot(x-p.x,z-p.z)<7.5)) continue
        const size=range(.83,1.41)
        tree(x,point.y-.12,z,size,size*range(.94,1.41),size,vary(0xffffe9))
        base(point,size*5.3)
        coast.push(point)
        placed++
      }
    }
  }
  for (const {geometry,material,items} of batches) {
    if (!items.length) continue
    const mesh = new InstancedMesh(geometry,material,items.length)
    items.forEach(({matrix,tint},index) => {
      mesh.setMatrixAt(index,matrix)
      if (tint) mesh.setColorAt(index,tint)
    })
    group.add(mesh)
  }
  scene.add(group)
  return group
}
