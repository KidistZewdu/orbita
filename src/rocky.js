import {
  BackSide, BufferAttribute, Color, DataTexture, DoubleSide, IcosahedronGeometry, InstancedMesh,
  LinearFilter, LinearMipmapLinearFilter, MathUtils, Matrix4, Mesh, PlaneGeometry,
  RepeatWrapping, Scene, ShaderMaterial, SphereGeometry, Vector3,
} from 'three'
import { SimplexNoise } from 'three/addons/math/SimplexNoise.js'

const { clamp, lerp, smoothstep } = MathUtils
const cells = 432, stride = cells + 1, spacing = 7
const directions = {
  0: [[-.39,.227,-1], [.32,.151,-1]],
  1: [[.37,.24,-1], [-.42,.17,-1]],
  3: [[-.14,.092,-1], [.17,.115,-1]],
}

function seeded(seed) {
  return () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

// Seamless, mipmapped turbulence and its finite differences. Used at different
// scales for everything from individual grains of regolith to atmospheric haze.
function turbulence() {
  const random = seeded(89371), size = 256, count = size*size
  const field = new Float32Array(count)
  for (let cell=32, weight=.54; cell>=1; cell/=2, weight*=.59) {
    const width = size/cell
    const grid = Float32Array.from({length:width*width}, () => random()-.5)
    for(let y=0;y<size;y++) {
      const a = Math.floor(y/cell)*width, b = (a+width)%grid.length
      const v = smoothstep(y%cell,0,cell)
      for(let x=0;x<size;x++) {
        const i = Math.floor(x/cell), j = (i+1)%width
        const u = smoothstep(x%cell,0,cell)
        field[y*size+x] += weight*lerp(lerp(grid[a+i],grid[a+j],u),lerp(grid[b+i],grid[b+j],u),v)
      }
    }
  }
  const bytes = new Uint8Array(count*4)
  const value = s => clamp(Math.round(255*(.5+s)),0,255)
  for(let i=0;i<count;i++) {
    const x = i%size
    bytes[4*i] = value(field[i])
    bytes[4*i+1] = value(field[(i+9867)%count])
    bytes[4*i+2] = value((field[i-x+(x+1)%size]-field[i])*4)
    bytes[4*i+3] = value((field[(i+size)%count]-field[i])*4)
  }
  const map = new DataTexture(bytes,size,size)
  map.wrapS = map.wrapT = RepeatWrapping
  map.generateMipmaps = true
  map.magFilter = LinearFilter
  map.minFilter = LinearMipmapLinearFilter
  map.needsUpdate = true
  return map
}

// Stamp nested impact basins into Mercury's older, rough highlands. The rim,
// collapsed floor and central uplift have separate radial profiles.
function impacts(heights,features,far,random) {
  const basins = far
    ? [[104,-243,298],[-156,-21,126],[261,4,51],[-99,-678,295]]
    : [[-21,-120,195],[208,-186,95],[-237,-339,123],[76,-690,352]]
  for (let i=0; i<440; i++) {
    const x = (random()-.5)*3000, z = (random()-.5)*3000
    const r = 15+random()**3*175
    if (Math.hypot(x,z+146)>310+r || (r<44 && Math.hypot(x,z-175)>r)) basins.push([x,z,r])
  }
  const index = x => clamp(Math.round(x/spacing+cells/2),0,cells)
  for(const [x,z,r] of basins) {
    const depth = Math.min(72,.37*r)
    const amplitude = random()*1.7+.5
    for(let row=index(z-1.6*r);row<=index(z+1.6*r);row++) {
      const dz = ((row-cells/2)*spacing-z)/r
      for(let col=index(x-1.6*r);col<=index(x+1.6*r);col++) {
        const dx = ((col-cells/2)*spacing-x)/r
        const i = row*stride+col
        const d = Math.sqrt(dx*dx+dz*dz) + (features[i]-.5)*.047
        if (d>1.6) continue
        const lip = Math.exp(-((d-1)**2)*64)
        const bowl = 1-smoothstep(d,.22,.99)
        const peak = r>135 ? .35*(1-smoothstep(d,.035,.25)) : 0
        heights[i] += depth*(.38*lip - .86*bowl + peak)
        features[i] += (.24*lip-.13*bowl)*amplitude
      }
    }
  }
}

function geology(id,far,random,sun) {
  const geometry = new PlaneGeometry(cells*spacing,cells*spacing,cells,cells)
  geometry.rotateX(-Math.PI/2)
  const positions = geometry.attributes.position
  const heights = new Float32Array(positions.count)
  const features = new Float32Array(positions.count)
  const shadow = new Float32Array(positions.count)
  const generator = new SimplexNoise({random})
  const noise = (x,z,s) => generator.noise(x/s+7,z/s+4)
  const volcanoes = far
    ? [[171,-482,209,352],[-204,-789,327,506],[-500,-46,129,243]]
    : [[-128,-557,264,458],[423,-764,163,340],[590,153,247,374]]
  const mesas = far
    ? [[-210,-372,108,206],[-341,-677,155,236],[307,-401,87,167],[398,-621,160,262],[-41,-598,47,131]]
    : [[256,-418,119,214],[410,-678,189,283],[-326,-539,117,188],[-218,-335,51,119],[78,-679,56,136]]

  // Most vertices are concentrated in the flight area. The outer strips
  // stretch out to the horizon without changing the ground query resolution.
  const expand = v => v + Math.sign(v)*Math.max(0,Math.abs(v)-1400)**2*.248
  for (let i=0;i<positions.count;i++) {
    const x = expand(positions.getX(i)), z = expand(positions.getZ(i))
    const broad = noise(x,z,389), ridges = noise(x,z,141)
    const crag = noise(x,z,59), fine = noise(x,z,24)
    const dist = Math.sqrt(x*x+z*z)
    const horizon = smoothstep(dist,660,1580)
    const ridge = 1-Math.abs(ridges)
    const detail = crag*4.2+fine*2
    let h, feature
    if (id===0) {
      h = 117 + 13*broad + 8*ridges + detail + 1.35*noise(x,z,15)
      const massif = 1-Math.abs(noise(x,z,310))
      h += (62*massif + 34*ridge + 49*broad + 12*crag)*smoothstep(dist,far ? 355 : 456,1030)
      feature = .51 + .23*crag + .17*ridges + .23*fine
    } else if (id===1) {
      const rift = 41*Math.sin(.012*z)+18*Math.sin(.026*z)+5*crag
      const river = volcanoes[0][0]*smoothstep(-z,0,-volcanoes[0][1])
      const bank = Math.abs(x-river-rift*smoothstep(z,-500,-145))
      const hills = smoothstep(bank,38,282)
      h = 27 + 4*broad + 2*ridges + detail*.38 + hills*(18+55*ridge+28*broad+detail*2)
      h += horizon*(52+64*ridge+41*broad)
      feature = (20+9*crag-bank)*.083 + .47
      for(const [cx,cz,peak,radius] of volcanoes) {
        const dx=x-cx,dz=z-cz
        const r=Math.sqrt(dx*dx+dz*dz)
        const d=(r+detail+6*ridges)/radius
        if (d>1.12) continue
        const flank = Math.max(0,1-d)
        const heat = 1-smoothstep(d,.068,.14)
        const gullies = Math.sin(13*Math.atan2(dz,dx)+2.6*ridges+.8*crag)
        const cone = peak*(Math.min(.86,flank**1.46)-.24*heat)
        const ground = 29+cone+flank*(15*ridges+7*crag+6*gullies+fine*3)
        h = lerp(h,ground,1-smoothstep(d,.61,1.08))
        const vein = (gullies+.95)*-3 + .8 + .35*crag
        feature = Math.max(feature,1.6*heat,vein*smoothstep(flank,.26,.64))
      }
      h -= clamp(feature,0,1)*5
    } else {
      const edge = smoothstep(Math.abs(x+43*broad),119,555)
      const wind = .047*z+.012*x+1.2*noise(x,z,184)+.21*crag
      const dunes = 1-Math.abs(Math.sin(wind*.5))
      h = 27+15*broad+5*ridges + (14+9*broad)*dunes**1.7+detail*.22
      h += (edge+.85*horizon)*(47*ridge+21*broad+detail*1.1)
      h += horizon*(73+75*noise(x,z,516))
      feature = 0
      for(const [cx,cz,r,peak] of mesas) {
        const d = Math.hypot(x-cx,(z-cz)*1.08)/r
        if(d>1.97) continue
        const erosion = (10*ridges + 5*crag + 2*fine)/r
        const t = d+erosion
        const layer = .25*(1-smoothstep(t,.79,1.67)) + .20*(1-smoothstep(t,.78,.96))
                    + .42*(1-smoothstep(t,.61,.72)) + .13*(1-smoothstep(t,.46,.56))
        const top = peak*layer + 40 + 9*ridges + detail*.68
        h = Math.max(h,lerp(h,top,1-smoothstep(t,1.11,1.7)))
        feature = Math.max(feature,1-smoothstep(t,.82,1.44))
      }
    }
    heights[i] = lerp(h,156+68*broad,smoothstep(dist,1460,2140))
    features[i] = feature
    positions.setXYZ(i,x,h,z)
  }
  if (id===0) impacts(heights,features,far,random)
  for(let i=0;i<heights.length;i++) {
    heights[i] = clamp(heights[i],9,354)
    positions.setY(i,heights[i])
  }
  // Cast relief shadows once. Include near-field occlusion in the same pass.
  for(let row=1;row<cells;row++) for(let col=1;col<cells;col++) {
    const i=row*stride+col
    let blocked = 0
    for (let k=1.7;k<166;k+=1+k*.14) {
      const x = Math.round(col+sun.x*k), z = Math.round(row+sun.z*k)
      if (x<0 || x>cells || z<0 || z>cells) break
      const tangent = (heights[z*stride+x]-heights[i])/(k*spacing)
      blocked = Math.max(blocked,smoothstep(tangent,sun.y-.04,sun.y+.09))
    }
    shadow[i] = blocked
  }
  geometry.computeVertexNormals()
  geometry.setAttribute('feature',new BufferAttribute(features,1))
  geometry.setAttribute('shadow',new BufferAttribute(shadow,1))

  // Match the two triangles of the rendered grid exactly for close passes.
  function terrainHeight(x,z) {
    const u=clamp(x/spacing+cells/2,0,cells-.001)
    const v=clamp(z/spacing+cells/2,0,cells-.001)
    const a=Math.floor(u),b=Math.floor(v),i=a+stride*b
    const s=u-a,t=v-b
    return s+t<=1
      ? heights[i]*(1-s-t) + heights[i+1]*s + heights[i+stride]*t
      : heights[i+stride+1]*(s+t-1) + heights[i+1]*(1-t) + heights[i+stride]*(1-s)
  }
  return {geometry,terrainHeight,shadow,features,volcanoes}
}

const common = /* glsl */`
  uniform vec3 sun;
  uniform sampler2D field;
  uniform float time;
  const float side = FAR_SIDE == 1 ? 1. : 0.;
  vec3 horizon(vec3 view) {
    float d = length(view-sun);
    #if PLANET==0
      return vec3(.011,.014,.021);
    #elif PLANET==1
      return mix(vec3(.95,.50,.132),vec3(.76,.226,.058),side)+vec3(.18,.22,.17)*exp(-d*2.);
    #else
      vec3 dust = mix(vec3(.985,.629,.403),vec3(.89,.432,.342),side);
      return mix(dust,vec3(.73,.841,.916),.96*exp(-3.25*d*d));
    #endif
  }
`

const skyShader = /* glsl */`
  ${common}
  varying vec3 ray;

  float hash(vec2 p) {
    vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }

  float stars(vec2 p) {
    vec2 g = floor(p);
    float shade = hash(g);
    vec2 center = .1+.8*vec2(hash(g+.9),hash(g+.41));
    float d = length(fract(p)-center);
    return smoothstep(.972,1.,shade)*exp(-d*d*18.);
  }

  vec3 moon(vec3 color, vec3 view, vec3 center, float radius) {
    vec3 p = (view-normalize(center))/radius;
    if (length(p)>1.59) return color;
    vec2 q = vec2(p.x*.86-p.y*.42,p.y*1.29+p.x*.48);
    float n = texture2D(field,q*.27).r;
    float edge = length(q) + (n-.5)*.29;
    vec3 norm = vec3(q,sqrt(max(0.,1.-dot(q,q))));
    float illumination = max(0.,dot(norm,normalize(vec3(-sign(center.x),-.48,.24))));
    vec3 rock = vec3(.265,.216,.228)+vec3(.58,.46,.34)*illumination*(.58+n*.7);
    return mix(color,rock,(1.-smoothstep(.92,1.01,edge))*.83);
  }

  void main() {
    vec3 view=normalize(ray);
    float d=length(view-sun);
    float y=max(0.,view.y);
    vec3 color=horizon(view);
    #if PLANET==0
      vec2 uv = vec2(atan(view.x,-view.z),asin(clamp(view.y,-1.,1.)));
      float points = stars(uv*207.)*.79 + stars(uv*101.)*.57;
      color += vec3(.81,.89,1.)*points*smoothstep(-.025,.13,y);
      color += vec3(.62,.69,.84)*(.11*exp(-5.*d)+.51*exp(-16.*d));
      float phase = atan(view.y-sun.y,view.x-sun.x);
      float streak = pow(abs(cos(phase*3.+.42)),92.)*.7 + pow(abs(sin(phase*4.)),190.)*.38;
      color += vec3(1.,.78,.52)*(streak*exp(-12.*d)+.63*exp(-32.*d));
      color = mix(color,vec3(1.,.996,.955),1.-smoothstep(.028,.030,d));
    #elif PLANET==1
      // Low, wind-sheared sulfur clouds, lit through the thinner parts.
      vec2 uv=view.xz/(y+.24)*.15+time*vec2(.0013,-.0005)+cameraPosition.xz*.000038;
      vec2 warp=texture2D(field,uv*.46).rg-.5;
      vec4 storm=texture2D(field,uv+warp*.103);
      vec2 detail=texture2D(field,uv*3.33+warp*.28+time*.0022).rg;
      float f=storm.r*.67+detail.r*.28+detail.g*.17;
      vec3 cloud=mix(vec3(.21,.069,.053),vec3(.73,.36,.071),smoothstep(.18,.83,f));
      cloud += vec3(.24,.12,.032)*max(0.,storm.b-.56);
      float open=smoothstep(.39,.81,f);
      vec3 gold=vec3(1.,.645,.22)*exp(-3.23*d)*(.5+open);
      color=mix(color,cloud+gold,1.-exp(-6.*y));
      color+=vec3(1.,.75,.37)*exp(-10.*d)*(.51+open);
      color+=vec3(1.,.85,.48)*(.34+.6*open)*(1.-smoothstep(.012,.045,d));
    #else
      vec3 high = mix(vec3(.35,.222,.257),vec3(.166,.144,.258),side);
      vec3 mid = mix(vec3(.83,.409,.253),vec3(.59,.237,.242),side);
      vec3 sky=mix(mid,high,smoothstep(.13,.93,y));
      sky=mix(sky,vec3(.38,.69,.926),.85*exp(-4.*d*d));
      color=mix(color,sky,1.-exp(-6.1*y));
      vec2 uv=view.xz/(y+.21)*vec2(.095,.25)+time*.00053;
      float ice=texture2D(field,uv).g*.74+texture2D(field,uv*2.5).r*.26;
      color+=vec3(.97,.78,.72)*smoothstep(.53,.87,ice)*.125*smoothstep(.01,.21,y);
      color+=vec3(.41,.62,.86)*(.37*exp(-5.7*d)+.54*exp(-34.*d));
      color=mix(color,vec3(1.,.985,.923),1.-smoothstep(.011,.014,d));
      float direction = 1.-2.*side;
      color=moon(color,view,vec3(.236*direction,.239,-1.),.018);
      color=moon(color,view,vec3(.069*direction,.278,-1.),.008);
    #endif
    gl_FragColor = vec4(color,1.);
  }
`

const groundVertex = /* glsl */`
  varying vec3 p,n;
  varying float materialBand,occlusion,shade;
  #ifndef USE_INSTANCING
    attribute float feature,shadow;
  #endif
  void main() {
    #ifdef USE_INSTANCING
      p=(instanceMatrix*vec4(position,1.)).xyz;
      n=normalize(mat3(instanceMatrix)*normal);
      occlusion=instanceColor.r;
      materialBand=instanceColor.g;
      shade=instanceColor.b*(.65+.27*position.y);
    #else
      p=position;
      n=normal;
      materialBand=feature;
      occlusion=shadow;
      shade=1.;
    #endif
    gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
  }
`

const groundShader = /* glsl */`
  ${common}
  varying vec3 p,n;
  varying float materialBand,occlusion,shade;
  void main() {
    vec3 delta=p-cameraPosition;
    float range=length(delta);
    vec3 view=normalize(delta);
    vec2 st=p.xz+p.y*vec2(.49,-.68);
    vec4 field1=texture2D(field,st*.00269);
    vec4 grit=texture2D(field,(p.xz+p.y*vec2(-.84,.55))*.032);
    vec4 dust=texture2D(field,st*.158);
    float rough=field1.g*.38+grit.r*.35+dust.g*.27-.5;
    vec2 bump=(grit.ba-.5)*.44 + (dust.ba-.5)*.32;
    vec3 N=normalize(n+vec3(bump.x,0.,bump.y));
    float slope=1.-N.y;
    float light=max(0.,dot(N,sun))*(1.-occlusion*.96);
    float fresnel=1.-clamp(dot(-view,N),0.,1.);
    vec3 color;
    #if PLANET==0
      // Bare, porous regolith has a sharp light / shadow boundary.
      vec3 silicate=mix(vec3(.495,.453,.408),vec3(.58,.619,.681),side);
      float ejecta=clamp(.63+materialBand*.69+rough*.79,.42,1.36);
      float reflectance=.34+.8*sqrt(light);
      float key=reflectance*smoothstep(.003,.14,light);
      color=silicate*ejecta*(vec3(.161,.186,.224)+vec3(1.12,1.063,1.)*key)*shade;
      color+=vec3(.081,.093,.118)*fresnel*(1.-occlusion);
      color+=vec3(.45,.39,.35)*exp(-length(view-sun)*9.);
      color*=1.+.43*rough;
    #elif PLANET==1
      vec3 basalt=mix(vec3(.155,.053,.043),vec3(.408,.173,.057),field1.g+rough);
      color=basalt*shade*(vec3(.85,.63,.39)+vec3(1.09,1.04,.79)*light);
      color+=vec3(.26,.117,.037)*fresnel*.47;
      #ifndef BOULDER
        vec2 flow=texture2D(field,p.xz*.007 + vec2(time*.0018,-time*.004)).rg;
        float depth=materialBand+(grit.r-.5)*.86+(field1.r-.5)*.39;
        float lava=smoothstep(.12,.69,depth);
        float heat=clamp(flow.r*.8+flow.g*.45+rough*.6,.04,1.);
        float crack=1.-smoothstep(.007,.069,abs(flow.r-.44));
        vec3 molten=vec3(1.52,.12+heat*heat*.74,.018+.17*heat*heat);
        float crust=1.-smoothstep(.27,.49,heat+.13*crack);
        color=mix(color,mix(molten,vec3(.26,.056,.016),crust),lava);
        color+=vec3(.41,.093,.014)*smoothstep(-.53,.69,depth)*(.65+flow.g);
        color+=vec3(1.,.233,.019)*crack*smoothstep(.46,.95,flow.g)*.68;
      #endif
      float mist = range*.00163;
      color=mix(color,horizon(view),1.-exp(-mist*(.53+mist*.65)));
    #else
      float strata=p.y+sin(p.x*.051)*.63+field1.r*3.4+rough*1.97;
      float bands=.081*sin(strata*.48)+.045*sin(strata*2.1)+.061*sin(strata*.215);
      vec3 stone=mix(vec3(.515,.163,.071),vec3(.84,.42,.204),.53+bands*2.2+rough);
      float angle=.82*p.x+1.51*p.z+field1.g*16.+grit.g*2.;
      float ripple=.046*sin(angle)*(1.-smoothstep(50.,260.,range));
      vec3 sand=mix(vec3(.698,.294,.151),vec3(.986,.607,.351),field1.r+rough*.73+ripple);
      vec3 base=mix(sand,stone,clamp(slope*2.5+materialBand*.79,0.,1.));
      color=base*shade*(vec3(.761,.628,.681)+light*vec3(1.21,1.13,1.));
      color+=vec3(.091,.051,.063)*(1.-light)+.024*fresnel;
      color*=1.+rough*.44;
      float mist=range*.000995;
      color=mix(color,horizon(view),1.-exp(-mist*(.41+mist*.59)));
    #endif
    gl_FragColor=vec4(color,1.);
  }
`

function scatter(scene,terrain,random,material,planetId) {
  const count=2500
  const geometry=new IcosahedronGeometry(1)
  const stones=new InstancedMesh(geometry,material,count)
  const transform=new Matrix4(), scale=new Vector3(), data=new Color()
  let placed=0
  for(let k=0; k<3000 && placed<count; k++) {
    const span=random()<.48 ? 440 : 1480
    const cx=(random()*2-1)*span,cz=(random()*2-1)*span
    const size=.44+4.9*random()**3
    for(let j=0;j<8 && placed<count;j++) {
      const x=cx+(random()-.5)*j*12,z=cz+(random()-.5)*j*12
      const i=clamp(Math.round(z/spacing)+cells/2,0,cells)*stride+
        clamp(Math.round(x/spacing)+cells/2,0,cells)
      if(planetId===1 && terrain.features[i]>.28) continue
      const y=terrain.terrainHeight(x,z)
      const r=size*(1-j*.1)
      transform.makeRotationY(random()*Math.PI*2)
      transform.scale(scale.set(r*(.71+random()),r*(.62+random()*.59),r))
      transform.setPosition(x,y+r*.17,z)
      stones.setMatrixAt(placed,transform)
      // Pack shadow, geological material and tint into a single instance record.
      stones.setColorAt(placed,data.setRGB(terrain.shadow[i],planetId===0 ? random() : 1,.74+random()*.56))
      placed++
    }
  }
  stones.count=placed
  scene.add(stones)
}

// Local plumes rise from the calderas, broadening and drifting leeward.
function fumaroles(scene,terrain,uniforms) {
  const material=new ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:DoubleSide,
    vertexShader:`
      varying vec2 st;
      varying float dist;
      void main() {
        st=uv;
        vec3 center=modelMatrix[3].xyz;
        vec3 toward=normalize(cameraPosition-center);
        vec3 right=normalize(vec3(toward.z,0.,-toward.x)+vec3(.00001));
        vec3 p=center+vec3(83.*uv.y*uv.y,position.y,29.*uv.y)+right*position.x;
        dist=length(cameraPosition-p);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:`
      uniform sampler2D field;
      uniform float time;
      varying vec2 st;
      varying float dist;
      void main() {
        vec2 flow=st*vec2(.48,.29)-vec2(.003,.011)*time;
        vec2 warp=texture2D(field,flow).rg-.5;
        float puff=texture2D(field,flow*2.9+warp*.089).r;
        float width=(.09+.22*st.y)*(.67+puff*.61);
        float edge=abs(st.x-.5+warp.x*.15);
        float density=(1.-smoothstep(width*.14,width,edge))*(1.-smoothstep(.21,1.,st.y));
        density*=smoothstep(12.,90.,dist)*smoothstep(.08,.64,puff+warp.y*.57);
        vec3 ash=mix(vec3(.171,.069,.052),vec3(.659,.333,.125),puff);
        vec3 color=mix(vec3(1.,.371,.074),ash,smoothstep(0.,.43,st.y));
        gl_FragColor=vec4(color,.83*density*exp(-dist*.00068));
      }
    `,
  })
  material.forceSinglePass=true
  const shape=new PlaneGeometry(416,343,1,10).translate(0,171.5,0)
  for(const [x,z] of terrain.volcanoes) {
    const plume = new Mesh(shape,material)
    plume.position.set(x,terrain.terrainHeight(x,z)-3,z)
    plume.frustumCulled=false
    scene.add(plume)
  }
}

export function createRocky(planetId,farSide=false) {
  const scene=new Scene()
  const random=seeded(283+planetId*934+(farSide ? 741 : 0))
  const sun=new Vector3(...directions[planetId][farSide ? 1 : 0]).normalize()
  const terrain=geology(planetId,farSide,random,sun)
  const uniforms={ sun:{value:sun},time:{value:0},field:{value:turbulence()} }
  const defines={ PLANET:planetId,FAR_SIDE:farSide ? 1 : 0 }
  const ground=new ShaderMaterial({
    uniforms,defines,vertexShader:groundVertex,fragmentShader:groundShader,
  })
  scene.add(new Mesh(terrain.geometry,ground))
  // Three defines USE_INSTANCING only in the vertex stage. Keep solid rocks
  // separate from the luminous channels in the Venus fragment shader too.
  const stone=planetId===1 ? new ShaderMaterial({
    uniforms,defines:{...defines,BOULDER:1},vertexShader:groundVertex,fragmentShader:groundShader,
  }) : ground
  scatter(scene,terrain,random,stone,planetId)
  if(planetId===1) fumaroles(scene,terrain,uniforms)

  const sky=new Mesh(new SphereGeometry(1,32,16),new ShaderMaterial({
    uniforms,defines,depthWrite:false,side:BackSide,fragmentShader:skyShader,
    vertexShader:`
      varying vec3 ray;
      void main() {
        ray=position;
        gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
      }
    `,
  }))
  sky.frustumCulled=false
  sky.renderOrder=1000
  scene.add(sky)
  return {
    scene,terrainHeight:terrain.terrainHeight,
    update(camera,seconds,reduced) {
      uniforms.time.value=reduced ? 0 : seconds
    },
  }
}
