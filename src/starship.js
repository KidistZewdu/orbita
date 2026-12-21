import {
  AdditiveBlending, BufferGeometry, Color, DoubleSide, Float32BufferAttribute,
  Group, Mesh, MeshBasicMaterial, MeshPhongMaterial, ShaderMaterial,
} from 'three'

// Cross sections run from the nose (-Z) to the nozzles (+Z). A batch is a
// single draw call, including the individual pieces of each engine iris.
function batch() {
  const points = [], colors = []
  const color = new Color()
  function face(tint, ...vertices) {
    color.setHex(tint)
    for (let i = 1; i + 1 < vertices.length; i++) {
      points.push(...vertices[0], ...vertices[i], ...vertices[i + 1])
      for (let j = 0; j < 3; j++) colors.push(color.r, color.g, color.b)
    }
  }
  function mesh(material, name) {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geometry.computeVertexNormals()
    const result = new Mesh(geometry, material)
    result.name = name
    return result
  }
  return { face, mesh }
}

const ceramic = 0xeef4fa, frost = 0xcddbe9, silver = 0x98abc0
const steel = 0x566880, navy = 0x263853, graphite = 0x121c2c, black = 0x060b15
const coral = 0xf46438, ice = 0x9cffff
const mix = (a, b, f) => a + (b - a) * f

export function createStarship() {
  const object = new Group()
  object.name = 'Orbita survey vessel'
  const hull = batch(), lamps = batch(), glass = batch()
  const panel = hull.face, light = lamps.face
  const engineX = .315
  const engineY = .015
  const exhaustZ = .647

  // Faceted pressure hulls with a narrow top deck, beveled cheeks and keel.
  // Each row specifies Z, half beam, top and bottom elevations, livery.
  function loft(x, rows) {
    let prev
    rows.forEach(([z, w, top, bottom, paint], i) => {
      const ring = [[-.46,1],[.46,1],[.88,.83],[1,.56],[.91,.24],[.55,0],
        [-.55,0],[-.91,.24],[-1,.56],[-.88,.83]]
        .map(([a,b]) => [x + a*w, mix(bottom,top,b), z])
      if (!i) panel(steel, ...ring)
      else {
        const palette = [paint, paint, silver, navy, steel, graphite, steel, navy, silver, paint]
        for (let j=0; j<ring.length; j++) {
          const k = (j+1)%ring.length
          panel(palette[j], prev[j], prev[k], ring[k], ring[j])
        }
      }
      prev = ring
    })
    panel(graphite, ...prev)
  }

  loft(0, [
    [-1.035,.018,.006,-.022],[-.95,.057,.033,-.048,steel],
    [-.65,.116,.079,-.093,ceramic],[-.38,.167,.103,-.135,frost],
    [-.12,.197,.115,-.144,navy],[.08,.174,.123,-.131,ceramic],
    [.23,.145,.091,-.116,frost],[.25,.144,.088,-.11,navy],
    [.415,.108,.053,-.074,silver],[.49,.072,.023,-.055,graphite],
  ])

  // The canopy is an inset blue-black shell under two transverse ribs.
  let arch
  for (const [z, width, sill, top, rib] of [
    [-.735,.044,.068,.072],[-.5,.093,.091,.184],
    [-.346,.102,.11,.213],[-.334,.103,.11,.213,true],
    [-.14,.091,.118,.193],[-.123,.092,.119,.192,true],
    [.016,.058,.12,.14],
  ]) {
    const section = [[-1,0],[-.77,.66],[-.39,.98],[.39,.98],[.77,.66],[1,0]]
      .map(([x,y]) => [x*width, mix(sill,top,y), z])
    if (arch) {
      for (let j=0; j<5; j++) {
        const tint = [0x0e2440,0x1e608b,0x0d3059,0x192e50,0x081630][j]
        const draw = rib ? panel : glass.face
        draw(rib ? steel : tint, arch[j], arch[j+1], section[j+1], section[j])
      }
    }
    arch = section
  }
  panel(navy, ...arch)

  // A recessed telemetry bar occupies the flat face between the two bells.
  panel(steel,[-.066,.008,.492],[.066,.008,.492],[.052,-.043,.492],[-.052,-.043,.492])
  panel(black,[-.057,.003,.494],[.057,.003,.494],[.044,-.031,.494],[-.044,-.031,.494])
  light(0x48bfff,[-.04,-.006,.496],[.04,-.006,.496],[.036,-.015,.496],[-.036,-.015,.496])

  for (const side of [-1,1]) {
    const p = (x,y,z) => [x*side,y,z]
    panel(navy,p(.005,.123,.103),p(.066,.123,.103),p(.031,.094,.23),p(.005,.094,.23))
    panel(silver,p(.006,.125,.107),p(.054,.125,.107),p(.025,.099,.218),p(.006,.099,.218))
    panel(steel,p(.004,.088,.277),p(.048,.088,.277),p(.025,.066,.372),p(.004,.066,.372))

    // The swept wing changes chord, camber and dihedral across its span.
    // Split the top skin into access panels, ailerons and heat shields.
    const sections = [
      [.084,-.69,.34,.018,.063],[.22,-.445,.43,.014,.056],
      [.455,-.085,.395,.004,.05],[.691,.18,.465,-.029,.036],
      [.83,.334,.555,-.048,.028],[.966,.48,.625,-.045,.02],
      [1,.54,.615,-.018,.013],
    ]
    for (let i=1; i<sections.length; i++) {
      const at = (u,v,lift=0) => {
        const [x,fore,aft,y,t] = sections[i].map((n,j) => mix(sections[i-1][j],n,u))
        return p(x, y + t*lift, mix(fore,aft,v))
      }
      const strip = (tint,a,b,c,d) => {
        panel(tint,at(0,a,c),at(1,a,c),at(1,b,d),at(0,b,d))
      }
      strip(steel,0,.095,0,1)
      strip(navy,.095,.85,1,1)
      strip(silver,.85,1,1,-.32)
      strip(graphite,1,0,-.32,0)
      const tile = (tint,a,b,c,d) => {
        panel(tint,at(a,c,1.05),at(b,c,1.05),at(b,d,1.05),at(a,d,1.05))
      }
      const left = i===4 ? .26 : .015
      const right = i===5 ? .72 : .978
      tile(i === 5 ? frost : ceramic,left,right,.109,.57)
      tile(i === 4 ? silver : frost,left,right,.585,.79)
      if (i===4) tile(coral,.015,.246,.109,.79)
      if (i===3) {
        for (let n=0; n<4; n++) {
          const v=.19+n*.083
          panel(navy,at(.05,v,1.12),at(.37,v,1.12),at(.32,v+.046,1.12),at(.05,v+.046,1.12))
        }
      }
    }
    // Narrow wingtip beacon.
    light(side < 0 ? 0xff5342 : 0x68ffea,
      p(.947,-.024,.582),p(.995,-.005,.59),p(.995,-.011,.624),p(.947,-.032,.618))

    // Shoulder strakes connect the main hull to the two independent drives.
    loft(side*.187,[
      [-.418,.015,.046,-.015],[-.10,.082,.085,-.083,ceramic],
      [.18,.084,.081,-.088,steel],[.384,.069,.05,-.052,navy],
      [.43,.044,.034,-.044,graphite],
    ])
    loft(side*engineX,[
      [-.305,.018,.04,-.022],[-.13,.086,.107,-.062,frost],
      [.035,.117,.15,-.089,ceramic],[.086,.127,.15,-.102,graphite],
      [.165,.138,.16,-.115,ceramic],[.379,.145,.164,-.12,frost],
      [.402,.144,.161,-.12,navy],[.518,.138,.15,-.112,ceramic],
      [.535,.13,.142,-.108,steel],
    ])
    // Recessed heat sinks, flanked by white fairings.
    panel(graphite,p(.263,.164,.161),p(.367,.164,.161),p(.374,.168,.37),p(.256,.168,.37))
    for (let j=0; j<6; j++) {
      const z=.184+.031*j
      panel(steel,p(.273,.17,z),p(.357,.17,z),p(.357,.173,z+.014),p(.273,.173,z+.014))
    }

    // Canted stabilizers sit outside the engine pods. Their exposed angled
    // edges have their own dark coating and a strip of navigation lighting.
    const tail = (u,v,d=0) => p(mix(.432,.591,u)+d, mix(.037,.308,u),
      mix(mix(.049,.417,v),mix(.421,.512,v),u))
    const fin = (color,a,b,c,d,offset) => panel(color,tail(a,c,offset),tail(a,d,offset),tail(b,d,offset),tail(b,c,offset))
    for (const k of [-1,1]) {
      fin(ceramic,0,.89,0,1,k*.009)
      fin(navy,.89,1,0,1,k*.009)
      fin(silver,0,.85,.7,1,k*.0098)
      fin(navy,0,.8,0,.17,k*.01)
      fin(coral,.745,.825,.15,.96,k*.011)
    }
    for (const v of [0,1]) panel(navy,tail(0,v,-.009),tail(1,v,-.009),tail(1,v,.009),tail(0,v,.009))
    panel(steel,tail(1,0,-.009),tail(1,1,-.009),tail(1,1,.009),tail(1,0,.009))
    light(ice,tail(.91,.8,-.011),tail(1,.8,-.011),tail(1,1,.011),tail(.91,1,.011))

    // Concentric turbine shrouds. Staggered petals and a dark insulating
    // ring give the hot inner disk a hard, readable edge at chase distance.
    const point = (radius,z,j) => {
      const theta = j*Math.PI/16
      return p(engineX+radius*Math.cos(theta),engineY+radius*Math.sin(theta),z)
    }
    for (let j=0; j<32; j++) {
      const band = (a,z,b,w,tint,draw=panel) => draw(tint,point(a,z,j),point(a,z,j+1),point(b,w,j+1),point(b,w,j))
      band(.127,.526,.133,.56,steel)
      band(.133,.56,.13,.603,j%2 ? navy : graphite)
      band(.13,.603,.129,.614,silver)
      band(.129,.614,.117,exhaustZ,j%2 ? steel : silver)
      band(.117,exhaustZ,.105,exhaustZ,navy)
      band(.105,exhaustZ,.095,.639,0x149fff,light)
      band(.095,.639,.079,.64,j%2 ? graphite : navy)
      band(.079,.64,.07,.629,0x62ecff,light)
      band(.07,.629,.056,.62,ice,light)
      light(0xffffff,point(.056,.62,j),point(.056,.62,j+1),point(0,.62,0))
    }
  }

  object.add(
    hull.mesh(new MeshPhongMaterial({vertexColors:true, side:DoubleSide, shininess:39, specular:0x46566a}), 'Airframe'),
    glass.mesh(new MeshPhongMaterial({vertexColors:true, side:DoubleSide, shininess:85, specular:0xb6f8ff}), 'Canopy'),
    lamps.mesh(new MeshBasicMaterial({vertexColors:true, side:DoubleSide}), 'Running lights'),
  )
  const update = addExhaust(object, engineX, engineY, exhaustZ)
  return { object, update }
}

// Two tapered translucent jets and two camera-facing glow sprites in one
// mesh. Their lengths live in ship space so a bank changes their projection.
function addExhaust(parent, x, y, z) {
  const centers = [], parameters = [], indices = []
  for (const side of [-1,1]) {
    const vertex = (u,v,type) => {
      centers.push(x*side,y,z)
      parameters.push(u,v,type)
    }
    const sprite = centers.length/3
    vertex(-1,-1,1)
    vertex(1,-1,1)
    vertex(1,1,1)
    vertex(-1,1,1)
    indices.push(sprite,sprite+1,sprite+2,sprite,sprite+2,sprite+3)
    const segments=16
    for (let j=0; j<=10; j++) {
      for (let i=0; i<=segments; i++) {
        const n=centers.length/3, m=n-segments-1
        vertex(2*Math.PI*i/segments, j/10, 0)
        if (i && j) indices.push(m-1,m,n,n,n-1,m-1)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(centers,3))
  geometry.setAttribute('parameters', new Float32BufferAttribute(parameters,3))
  geometry.setIndex(indices)
  const material = new ShaderMaterial({
    transparent:true, depthWrite:false, blending:AdditiveBlending, side:DoubleSide,
    uniforms:{power:{value:0}, pulse:{value:0}, boost:{value:0}},
    vertexShader: `
      attribute vec3 parameters;
      varying vec3 v;
      uniform float power, pulse, boost;
      void main(){
        v = parameters;
        vec4 pos = modelViewMatrix * vec4(position,1.);
        if (v.z > .5) {
          float scale = length(modelViewMatrix[0].xyz);
          pos.xyz += vec3(v.xy * vec2(.425,.283),.012) * scale;
        } else {
          float r = .071 * (1. - pow(v.y,.78)) * (1. + .068 * sin(21.*v.y - pulse));
          vec3 offset = vec3(r*cos(v.x), r*sin(v.x), v.y * (.092 + .33*power + .37*boost));
          pos += modelViewMatrix * vec4(offset,0.);
        }
        gl_Position = projectionMatrix * pos;
      }
    `,
    fragmentShader: `
      varying vec3 v;
      uniform float power, pulse, boost;
      void main(){
        vec3 blue = vec3(.025,.48,1.);
        if (v.z > .5) {
          float d = length(v.xy * vec2(1.5,1.));
          float haze = (1. - smoothstep(.06,.98,d)) * exp(-1.75*d);
          float star = exp(-abs(v.y)*53.) * (1.-smoothstep(.0,.99,abs(v.x)));
          gl_FragColor = vec4(blue*haze + vec3(.52,.81,1.)*star, .54 + .25*power + .12*boost);
        } else {
          float axial = 1.-v.y;
          vec3 tint = mix(blue,vec3(.64,.96,1.),axial*axial);
          float wave = .94 + .06*sin(21.*v.y-pulse);
          gl_FragColor = vec4(tint, pow(axial,1.35) * wave * (.34+.26*power+.12*boost));
        }
      }`,
  })
  material.forceSinglePass = true
  const jets = new Mesh(geometry,material)
  jets.name = 'Twin plasma jets'
  jets.frustumCulled = false
  parent.add(jets)
  const {pulse,power,boost} = material.uniforms
  return (seconds, throttle=0, overdrive=0) => {
    pulse.value = (seconds*12)%(2*Math.PI)
    power.value = throttle
    boost.value = overdrive
  }
}
