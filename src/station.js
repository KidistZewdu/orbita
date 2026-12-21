import {
  BoxGeometry, BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute,
  Group, InstancedMesh, Matrix4, MeshBasicMaterial, MeshStandardMaterial,
  Quaternion, SphereGeometry, Vector3,
} from 'three'

const tau = Math.PI * 2

// One curved hull plate. The bevels catch the sun at grazing angles even
// when the camera is looking almost straight down the axis of the station.
function hullPlate(radius, width, depth, angle, bevel, divisions) {
  const outside = radius + width / 2, inside = radius - width / 2
  const top = depth / 2, bottom = -top
  const profile = [
    [outside - bevel, top], [inside + bevel, top], [inside, top - bevel],
    [inside, bottom + bevel], [inside + bevel, bottom], [outside - bevel, bottom],
    [outside, bottom + bevel], [outside, top - bevel],
  ]
  const positions = []
  const slice = a => profile.map(([r,z]) => [r * Math.cos(a), r * Math.sin(a), z])
  let start = slice(-angle / 2)
  for (let i = 1; i < 7; i++) positions.push(...start[0], ...start[i], ...start[i+1])
  for (let i = 1; i <= divisions; i++) {
    const end = slice(angle * (i / divisions - .5))
    for (let j = 0; j < 8; j++) {
      const k = (j+1) % 8
      positions.push(...start[j], ...end[j], ...start[k], ...end[j], ...end[k], ...start[k])
    }
    start = end
  }
  for (let i = 1; i < 7; i++) positions.push(...start[0], ...start[i+1], ...start[i])
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.computeVertexNormals()
  return geometry
}

const ivory = 0xf3f0e7, ceramic = 0xced6df, nickel = 0x88939f, titanium = 0x59667c
const navy = 0x18253b, carbon = 0x0c1320, amber = 0xe98931, copper = 0xa36c39
const ice = 0x95ecff, white = 0xf3faff, warm = 0xffd397, cyan = 0x43dfff

export function createStation() {
  const object = new Group()
  const axis = new Group()
  const wheel = new Group()
  object.add(axis)
  axis.add(wheel)
  axis.rotation.set(-.68, -.19, .17, 'ZXY')
  axis.scale.setScalar(.001)

  const metal = new MeshStandardMaterial({ roughness: .43, metalness: .2 })
  const glass = new MeshStandardMaterial({ roughness: .25, metalness: .34 })
  const light = new MeshBasicMaterial({ toneMapped: false })
  const beacon = new MeshBasicMaterial({ toneMapped: false })
  const cube = new BoxGeometry()
  const ball = new SphereGeometry(1, 10, 6)
  const cylinder = segments => new CylinderGeometry(1, 1, 1, segments).rotateX(Math.PI / 2)
  const pipe = cylinder(12), canister = cylinder(24), core = cylinder(64)

  // Batch repeated parts per moving assembly. Local X is radial, Y tangential,
  // Z along the docking axis. All model dimensions below are in thousandths.
  function assembly(parent) {
    const batches = new Map()
    const radial = new Matrix4()
    const turn = radians => radial.makeRotationZ(radians)
    function part(shape, tint, x, y, z, w=1, h=1, d=1, material=metal, rotation) {
      let byShape = batches.get(material)
      if (!byShape) batches.set(material, byShape = new Map())
      let instances = byShape.get(shape)
      if (!instances) byShape.set(shape, instances = [])
      const matrix = new Matrix4()
      if (rotation) matrix.makeRotationFromQuaternion(rotation)
      matrix.scale(new Vector3(w,h,d)).setPosition(x,y,z).premultiply(radial)
      instances.push({ matrix, tint })
    }
    function finish() {
      for (const [material, shapes] of batches) {
        for (const [shape, parts] of shapes) {
          const mesh = new InstancedMesh(shape, material, parts.length)
          parts.forEach(({ matrix, tint }, index) => {
            mesh.setMatrixAt(index, matrix)
            mesh.setColorAt(index, new Color(tint))
          })
          parent.add(mesh)
        }
      }
    }
    const box = (...args) => part(cube, ...args)
    const drum = (tint,x,y,z,r,d,material) =>
      part(r > 60 ? core : r > 18 ? canister : pipe, tint,x,y,z,r,r,d,material)
    function strut(tint, x1,y1,z1, x2,y2,z2, w) {
      const end = new Vector3(x2-x1,y2-y1,z2-z1)
      const length = end.length()
      const alignment = new Quaternion().setFromUnitVectors(new Vector3(0,0,1), end.normalize())
      box(tint, (x1+x2)/2,(y1+y2)/2,(z1+z2)/2,w,w,length,metal,alignment)
    }
    const lamp = (x,y,z,r=5) => part(ball, cyan,x,y,z,r,r,r,beacon)
    return { turn, part, box, drum, strut, lamp, finish }
  }

  // The pressurised habitat rotates as a unit with its six elevators.
  const ring = assembly(wheel)
  const panel = tau / 48
  const support = hullPlate(746, 120, 82, panel, 8, 3)
  const armor = hullPlate(746, 136, 106, panel * .957, 15, 3)
  const rail = hullPlate(647, 13, 21, panel, 3, 3)
  for (let i = 0; i < 48; i++) {
    ring.turn(i * panel)
    ring.part(support, navy, 0,0,0)
    ring.part(armor, [ivory, ceramic, ivory, 0xe0e2dd][i%4], 0,0,0)
    ring.part(rail, titanium, 0,0,0)
    ring.box(nickel, 662,0,0,38,14,15)
    ring.box(navy, 814,0,0,3,96,33)
    ring.box(i%4 === 0 ? amber : nickel, 815,0,27,3,84,7)
    for (let j = -3; j <= 3; j++) {
      ring.box((i*5+j)%4 ? ice : warm, 816,j*12,1,3,7,9,light)
    }
    for (const side of [-1,1]) {
      ring.box(navy, 759,0,side*53,32,88,5)
      ring.box(titanium, 716,0,side*53,27,75,6)
      ring.box(i%4 === 0 ? amber : ivory, 716,0,side*57,24,67,5)
      for (let j = -3; j <= 3; j++) {
        const tint = (i+3*j)%5 ? ((i+j)%3 ? white : ice) : titanium
        ring.box(tint, 760,j*11,side*56,9,6,2, tint === titanium ? metal : light)
      }
      ring.box(ceramic, 784,0,side*54,10,78,6)
      if (i%2) ring.box(amber, 738,0,side*54,5,78,3)
    }
    if (i%4 === 2) {
      ring.box(titanium, 825,0,0,32,31,42)
      ring.lamp(844,0,0,8)
    }
  }
  ring.drum(navy,0,0,0,175,115)
  for (let i = 0; i < 6; i++) {
    ring.turn(i * tau / 6)
    // A shielded lift tube enclosed by four rails and a Warren truss.
    ring.box(navy, 419,0,0,520,46,47)
    for (let k = 0; k < 8; k++) {
      const r = 169 + k*63
      ring.box(k%4 === 0 ? titanium : ceramic, r+30,0,0,57,50,52)
      ring.box(k%4 === 0 ? amber : navy, r+30,0,27,47,10,3)
      for (const s of [-1,1]) {
        const offset = k%2 ? -36 : 36
        ring.strut(nickel, r,offset,s*34, r+63,-offset,s*34,7)
        ring.strut(ceramic, r,s*36,offset, r+63,s*36,-offset,6)
      }
    }
    for (const s of [-1,1]) {
      for (const t of [-1,1]) {
        ring.box(ivory, 419,s*36,t*34,518,10,10)
        ring.strut(titanium, 502,s*36,t*34, 675,s*121,t*26,11)
        ring.strut(nickel, 153,s*60,t*68, 331,s*36,t*34,12)
      }
      ring.box(titanium, 427,s*36,0,12,14,77)
    }

    // Outer transfer nodes, with service tanks and docking collars at both ends.
    const tall = i%2 === 0
    const length = tall ? 231 : 173
    ring.box(navy, 743,0,0,186,117,124)
    ring.drum(steelColor(i),744,0,0,68,length)
    ring.drum(titanium,744,0,0,72,44)
    ring.box(amber, 835,0,0,12,80,48)
    ring.lamp(847,0,0,9)
    for (const s of [-1,1]) {
      ring.drum(nickel, 744,s*72,0,24,length*.63)
      ring.drum(ivory, 744,s*72,0,26,length*.43)
      ring.drum(titanium, 744,0,s*(length/2-5),71,12)
      ring.drum(navy, 744,0,s*(length/2+3),53,8)
      ring.drum(amber, 744,0,s*(length/2+8),40,6)
      ring.drum(carbon, 744,0,s*(length/2+12),32,4)
      ring.drum(ice, 744,0,s*(length/2+15),20,3,light)
      ring.drum(navy, 744,0,s*(length/2+17),16,3)
      ring.lamp(795,0,s*(length/2+4))
    }
  }
  ring.finish()

  const hub = assembly(axis)
  // Fixed axle, stepped docking collars and the service modules between them.
  hub.drum(titanium,0,0,0,123,584)
  for (const s of [-1,1]) {
    for (const [z,r,d,tint] of [
      [64,182,14,ceramic], [79,161,22,navy], [93,169,10,ivory],
      [124,146,53,nickel], [161,150,22,carbon], [177,154,10,amber],
      [189,149,13,ivory], [217,114,48,navy], [248,117,13,nickel],
      [274,126,44,ceramic], [299,105,9,navy], [312,98,19,ivory],
      [334,82,27,titanium], [350,87,11,ceramic], [360,72,12,carbon],
    ]) hub.drum(tint,0,0,s*z,r,d)
    hub.drum(ice, 0,0,s*368,59,5,light)
    hub.drum(navy, 0,0,s*372,54,6)
    hub.drum(nickel, 0,0,s*377,31,5)
    hub.drum(carbon, 0,0,s*380,25,3)
    for (let i = 0; i < 24; i++) {
      hub.turn(tau*i/24)
      hub.box(steelColor(i), 144,0,s*124,18,33,46)
      hub.box(i%4 ? ice : warm, 151,0,s*161,4,24,7,light)
      hub.box(steelColor(i+1), 128,0,s*274,11,29,35)
      hub.box(navy, 134,0,s*275,3,19,8)
      if (i%3 === 0) {
        hub.drum(ivory, 143,0,s*229,23,58)
        hub.drum(titanium, 143,0,s*259,19,7)
        hub.box(nickel, 88,0,s*340,17,19,52)
        hub.lamp(88,0,s*368,4)
      }
    }
  }

  // Two fixed wings. Each solar blanket has an independent support frame,
  // six cell strings, a central bus and thin silver collectors.
  for (let wing = 0; wing < 2; wing++) {
    hub.turn(Math.PI * wing)
    const z = -220
    hub.box(navy, 551,0,z,798,26,26)
    for (const s of [-1,1]) {
      hub.box(ivory, 545,s*18,z,805,7,12)
      hub.strut(nickel, 151,0,z+s*59, 410,0,z,14)
      for (let j = 0; j < 11; j++) {
        hub.strut(amber, 165+j*70,s*18,z+14,235+j*70,-s*18,z+14,5)
      }
    }
    for (let i = 0; i < 3; i++) {
      const x = 438 + i*192
      hub.box(amber, x,0,z,52,65,48)
      for (const side of [-1,1]) {
        const y = side * 131
        hub.box(copper, x,y,z,181,202,9)
        hub.box(0x14235b, x,y,z,174,194,12,glass)
        for (let j = -2; j <= 2; j++) hub.box(0x637fb1, x+j*29,y,z,2,194,14)
        for (let j = -3; j <= 3; j++) hub.box(j === 0 ? amber : 0x526a96, x,y+24*j,z,174,2,14)
        hub.box(nickel, x,y+side*101,z,181,5,12)
      }
    }
    hub.box(titanium, 933,0,z,34,52,48)
    hub.lamp(957,0,z,9)
  }
  hub.finish()

  function update(timeSeconds) {
    wheel.rotation.z = .28 + timeSeconds * .037
    const pulse = .5 + .5 * Math.cos(timeSeconds * 3.4)
    beacon.color.setScalar(.32 + .68 * pulse ** 4)
  }
  update(0)
  return { object, update }
}

function steelColor(index) {
  return index % 2 ? ceramic : ivory
}
