import {
  AdditiveBlending, BufferGeometry, Color, DataTexture, DoubleSide,
  Float32BufferAttribute, LinearFilter, LinearMipmapLinearFilter, Mesh,
  PerspectiveCamera, Points, RepeatWrapping, Scene, ShaderMaterial, Vector3,
} from 'three'

// Coordinates in the passage are local artistic units. S is measured along
// the flight path, with the planet's center at half the passage length.
const length = 590
const sight = 78
const tau = Math.PI * 2
const clamp = x => Math.max(0, Math.min(1,x))
function smooth(a,b,x) {
  const t = clamp((x-a)/(b-a))
  return t*t*(3-2*t)
}
function seed(value) {
  return () => (value = value * 16807 % 2147483647) / 2147483647
}
function center(s,point) {
  return point.set(
    4.4*Math.sin(.041*s) + 1.5*Math.sin(.091*s+.7),
    3.5*Math.cos(.052*s)+2.1*Math.sin(.075*s), -s)
}
function depth(s) { return .5 - Math.abs(.5 - s/length) }

// Each row describes the shadow, illuminated material, highlights and distant
// haze in one layer. These are illustrative colors, in display space.
const strata = [
  [ // Mercury — gray regolith and an exceptionally large metallic core
    [0x131625,0xa3a9ba,0xffbc69,0xe68f4c],
    [0x18101a,0x643328,0xff8f49,0xff5736],
    [0x231a22,0xca9573,0xfbead4,0xffb174],
    [0x1b2336,0xa4b2c9,0xe1f2ff,0xc8d6f0],
  ],
  [ // Venus — volcanic crust, silicate melt and a coppery glow
    [0x221032,0x985231,0xffc85a,0xff9b2f],
    [0x3f091a,0x982608,0xffec82,0xffb141],
    [0x4e0922,0xf9711b,0xffebae,0xff953d],
    [0x49152f,0xe58451,0xffe4a3,0xffbc8d],
  ],
  null, // Earth's iron, basalt and magma use the original lighting model.
  [ // Mars — rust, dark basalt and a sulfur-rich molten core
    [0x290f19,0xe36b3e,0xffba75,0xe77143],
    [0x170a21,0x82343e,0xff5336,0xf33736],
    [0x360c26,0xef4d36,0xffb271,0xff7858],
    [0x2c102c,0xc84a34,0xffcfa0,0xff9d70],
  ],
  [ // Jupiter — ammonia storms and compressed hydrogen
    [0x240f24,0xd36b38,0xffe7bf,0xffcc9e],
    [0x260c2c,0xb43643,0xffb671,0xfc8356],
    [0x101527,0x296380,0xbdfbff,0x88c6f5],
    [0x2b1630,0xb5664c,0xffdda0,0xffcd84],
  ],
  [ // Saturn — broad pale bands and helium rain
    [0x332130,0xd3a461,0xfff4bf,0xffe5ad],
    [0x0b1a33,0x246271,0xffda87,0x87d2dd],
    [0x152122,0x8d8735,0xfffa90,0xffde66],
    [0x362016,0xc9973d,0xfff7b2,0xffefbd],
  ],
  [ // Uranus — a mint-colored atmosphere above a deep ionic ocean
    [0x0b3546,0x48b4be,0xe1fff7,0xbcffff],
    [0x031535,0x067486,0x4efddd,0x54f6ec],
    [0x063349,0x12a999,0xc9fff5,0x80ffcb],
    [0x132e45,0x62aec3,0xd5fff9,0xa9fff4],
  ],
  [ // Neptune — violent indigo clouds and a pressurized icy mantle
    [0x040822,0x1943b8,0xb8e3ff,0x75c7ff],
    [0x020521,0x172983,0x38bfff,0x4186f6],
    [0x171143,0x5648cc,0xbbd4ff,0x9c89fa],
    [0x1e1543,0x7263d1,0xc9f7ff,0xb9a5ff],
  ],
]

// Cache CPU pixels only. Each scene still owns a disposable GPU texture.
const maps = {}
function surfaceMap(giant) {
  const key=giant?'clouds':'stone'
  const n=512
  const map=new DataTexture(maps[key]??=bakeMap(n,giant),n,n)
  map.wrapS=map.wrapT=RepeatWrapping
  map.magFilter=LinearFilter
  map.minFilter=LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}

// Build a periodic map of eroded fracture lines. Baking it once instead of
// evaluating cellular noise per pixel keeps the animated shader inexpensive.
// R is relief, G is crack width, and BA encode the two surface slopes.
function bakeMap(n,giant) {
  const pixels=new Uint8Array(n*n*4)
  const random=seed(7321)
  const grid=Float32Array.from({length:256*256},random)
  function noise(x,y,f) {
    x*=f
    y*=f
    const X=Math.floor(x), Y=Math.floor(y)
    x-=X
    y-=Y
    const u=x*x*(3-2*x),v=y*y*(3-2*y)
    const a=X&(f-1),b=(X+1)&(f-1),c=(Y&(f-1))<<8,d=((Y+1)&(f-1))<<8
    return (grid[a+c]*(1-u)+grid[b+c]*u)*(1-v) + (grid[a+d]*(1-u)+grid[b+d]*u)*v
  }
  const heights=new Float32Array(n*n)
  for (let row=0; row<n; row++) for (let col=0; col<n; col++) {
    const i=row*n+col,x=col/n,y=row/n
    const grain = noise(x,y,64)*.28 + noise(x,y,128)*.15 + noise(x,y,256)*.08
    const rock = noise(x,y,8)*.44 + noise(x,y,16)*.32 + noise(x,y,32)*.24
    if(giant) {
      // Softer density field, with two independent wind fields in BA.
      pixels[4*i]=255*(noise(x,y,4)*.42+rock*.49+grain*.17)
      pixels[4*i+1]=255*(grain+noise(x,y,32)*.48)
      pixels[4*i+2]=255*(noise(y,x,4)*.71+noise(y,x,16)*.29)
      pixels[4*i+3]=255*(noise(x,y,4)*.66+noise(x,y,8)*.34)
      continue
    }
    const a=x*7+noise(x,y,4)*1.3 + rock*.63 + grain*.22
    const b=y*7+noise(y,x,4)*1.3 + noise(y,x,16)*.42 + grain*.28
    const ix=Math.floor(a), iy=Math.floor(b)
    let first=4, second=4
    for (let j=iy-1;j<=iy+1;j++) for (let k=ix-1;k<=ix+1;k++) {
      const m=((k+7)%7)+((j+7)%7)*7
      const dx=k+.06+.88*grid[500+m]-a,dy=j+.06+.88*grid[700+m]-b
      const delta=dx*dx+dy*dy
      if (delta < first) {second=first; first=delta}
      else if (delta < second) second=delta
    }
    const crack=Math.exp(-7*(Math.sqrt(second)-Math.sqrt(first)))
    heights[i]=.75*rock+grain-.24*crack
    pixels[4*i]=255*clamp(heights[i]-.06)
    pixels[4*i+1]=255*crack
  }
  if (giant) return pixels
  for (let i=0;i<n*n;i++) {
    const row=i&~(n-1)
    const sx=heights[row+((i+1)&(n-1))]-heights[row+((i-1)&(n-1))]
    const sy=heights[(i+n)%(n*n)]-heights[(i+n*n-n)%(n*n)]
    pixels[i*4+2]=255*clamp(.5+sx*2.5)
    pixels[i*4+3]=255*clamp(.5+sy*2.5)
  }
  return pixels
}

const passageVertex = /* glsl */ `
  varying vec2 coords;
  varying vec3 eye, surface;
  void main(){
    eye = (modelViewMatrix*vec4(position,1.)).xyz;
    surface = normalMatrix*normal;
    coords=uv;
    gl_Position=projectionMatrix*vec4(eye,1.);
  }`

// The four palettes blend at the layer boundaries. The emissive channels in
// rock turn into moving reflections at the interface with the liquid core.
const uniformsGLSL = /* glsl */ `
  varying vec2 coords;
  varying vec3 eye, surface;
  uniform sampler2D basalt;
  uniform vec3 fogColor, layer;
  uniform vec3 shadowTint, litTint, glowTint;
  uniform float clock, world;
`

const rockShader = uniformsGLSL + /* glsl */ `
  void main(){
    float mantle=layer.x, metal=layer.y, solid=layer.z;
    vec3 view=normalize(-eye);
    vec3 faceN=normalize(cross(dFdx(eye),dFdy(eye)));
    vec3 n=normalize(surface);
    if (dot(n,faceN)<0.) n=-n;
    n=normalize(mix(faceN,n,.55+.39*metal-.44*solid));
    vec2 st=coords;
    vec4 bed=texture2D(basalt,st);
    vec4 detail=texture2D(basalt,st*4.+vec2(.31,.18));
    vec2 slope=(bed.ba-.5)*.68+(detail.ba-.5)*.31;
    float grain=bed.r*.72+detail.r*.28;
    n=normalize(n+vec3(slope,(slope.x-slope.y)*.45)*(1.-metal)*(.98-.77*solid));
    float shade=max(dot(n,normalize(vec3(-.41,.69,-.68))),0.);
    float rim=1.-abs(dot(view,n));
    float furnace=smoothstep(.2,.84,texture2D(basalt,st*.5+vec2(.03,clock*.007)).r);
    float heat=mix(.22,1.,mantle)*(.48+furnace*.82);
    float cracks=bed.g+detail.g*.34*mantle;
    float melt=smoothstep(.64-.365*heat,.92-.32*heat,cracks);
    float lava=1.-smoothstep(.075,.327,grain);
    vec3 ash=mix(vec3(.061,.102,.157),vec3(.091,.033,.032),mantle);
    vec3 stone=ash*(.4+grain*1.4)+mix(vec3(.29,.39,.48),vec3(.48,.138,.05),mantle)*shade*grain;
    stone+=vec3(1.,.23,.035)*(cracks*cracks*.54+furnace*.13)*heat;
    vec3 fire=mix(vec3(.89,.078,.008),vec3(1.,.7,.25),clamp(heat*(.37+.74*cracks),0.,1.));
    vec3 color=mix(stone,fire,max(melt,lava*.78*mantle)*(.48+.52*mantle));
    if (world!=2.) {
      float lamina = .5+.5*sin(44.*st.y+4.*grain+bed.g*.6);
      float mineral = grain*(.44+.81*shade);
      float seam = melt;
      if (world==0.) {
        // Fractured, speckled mineral grains between isolated hot faults.
        mineral+=.14*smoothstep(.55,.86,detail.r);
        seam=smoothstep(.73,.94,cracks)*furnace*(.41+mantle);
      } else if(world==1.) {
        // Convection exposes broad moving sheets between dark volcanic rafts.
        float lavaSheet = texture2D(basalt,st*.5+vec2(clock*.022,furnace*.27-clock*.019)).r;
        seam=max(melt,smoothstep(.45,.71,lavaSheet+.14*detail.r)*(.29+mantle));
      } else {
        // Exposed strata wind through the iron-rich Martian crust.
        mineral*=.84+lamina*.5;
        seam*=.15+mantle*.85;
      }
      color=mix(shadowTint,litTint,mineral);
      color+=glowTint*clamp(seam,0.,1.)*(.56+furnace*.6);
    }
    if (metal>.001) {
      vec2 flow=st*vec2(1.,.34)+vec2(clock*.011,-clock*.047);
      vec4 pool=texture2D(basalt,flow,2.7);
      vec4 folds=texture2D(basalt,flow*vec2(2.,.82)+.17*pool.rr+vec2(.023*clock,0.),1.75);
      vec3 r=reflect(-view,normalize(n+vec3(.38*(pool.ba-.5),.52*(folds.r-.44))));
      float shine=.5+.5*sin(7.*r.y+3.*r.x+3.*pool.r+3.*folds.r);
      float bright=.13+.33*pool.r+.33*shine+.13*folds.r+.18*rim;
      vec3 alloy=mix(vec3(.17,.031,.011),vec3(1.,.52,.069),smoothstep(.36,.8,bright));
      alloy+=vec3(.45,.48,.58)*smoothstep(.77,.94,bright);
      if(world!=2.) {
        float ribbon=world==3. ? .11*sin(r.x*19.+folds.r*7.-clock) : 0.;
        alloy=mix(shadowTint,litTint,smoothstep(.34,.84,bright+ribbon));
        alloy=mix(alloy,glowTint,smoothstep(.72,.96,bright+ribbon));
      }
      color=mix(color,alloy,metal);
    }
    if (solid>.001) {
      vec3 r=reflect(-view,n);
      float facets=abs(r.x*.75-r.y*.6);
      vec3 gold=mix(vec3(.155,.082,.042),vec3(.77,.57,.27),grain*.76+.54*shade);
      if(world!=2.) gold=mix(shadowTint,litTint,grain*.76+.54*shade);
      gold+=vec3(.53,.55,.52)*smoothstep(.54,.87,facets);
      gold+=vec3(.22,.19,.16)*smoothstep(.42,.76,bed.g);
      color=mix(color,gold,solid);
    }
    float d=length(eye);
    float haze=smoothstep(4.,74.,d);
    color*=smoothstep(0.,10.,d)*.48+.52;
    gl_FragColor=vec4(mix(color,fogColor,haze),1.);
  }`

// The giant planets have no rocky roof. Two currents advect the cloud decks,
// shear into liquid and then reveal bright metal or a lattice of dense ice.
const fluidShader = uniformsGLSL + /* glsl */ `
  void main(){
    float fluid=layer.x, compressed=layer.y, core=layer.z;
    bool ice=world>=6.;
    float d=length(eye);
    vec3 v=normalize(eye);
    vec3 n=normalize(surface);
    vec2 st=coords*vec2(.5,.44);
    float wind=world==4. ? .035 : world==5. ? -.017 : world==6. ? -.012 : .043;
    vec2 drift=clock*vec2(wind,-.019);
    vec4 gust=texture2D(basalt,st*.5+drift*.54);
    vec2 bend=(gust.ba-.5)*vec2(.64,.34);
    vec2 current=st+drift+bend;
    vec4 density=texture2D(basalt,current);
    vec4 folds=texture2D(basalt,current*2.+.16*density.ba-drift*1.46);
    vec4 spray=texture2D(basalt,current*4.+.24*folds.ab+drift*.4);
    float noise=density.r*.58+folds.r*.28+spray.r*.14;
    float jet=st.y+gust.b*.11+density.a*.078+clock*.018;
    float whorl=.5+.5*sin(6.283185*st.x+6.*(noise-.5)+clock*.44);
    float light=smoothstep(.24,.75,noise);
    float weather;
    if(world==4.) weather=.23*sin(34.*jet)+.23*whorl-.08;
    else if(world==5.) weather=.15*sin(67.*jet)+.084*sin(16.*jet)+.095;
    else if(world==6.) weather=.25*gust.a+.13*sin(15.*jet)-.033;
    else weather=.29*whorl-.17+.08*sin(12.*gust.b+clock*.36);
    float cloud=clamp(light+weather+.23*(spray.g-.5),0.,1.);
    vec3 color=mix(shadowTint,litTint,smoothstep(.08,.77,cloud));
    color=mix(color,glowTint,smoothstep(.68,1.17,cloud+.13*folds.g));
    if(fluid>0.){
      vec3 flowN=normalize(n+vec3((density.ba-.5)*.83,(noise-.5)*.5));
      vec3 reflection=reflect(v,flowN);
      float ripples=sin(3.*reflection.y+9.*density.a+5.*folds.r+clock*.42);
      float crest=1.-abs(ripples);
      float pool=.48+.31*reflection.x+.44*(noise-.5)+.14*ripples;
      vec3 liquid=mix(shadowTint,litTint,smoothstep(.03,.98,pool));
      float ridge=ice ? pow(crest,5.) : smoothstep(.67,.99,pool);
      liquid+=glowTint*(ridge*.59+.14*folds.g);
      color=mix(color,liquid,fluid);
      if (compressed>0.) {
        float facet=abs(dot(reflection,vec3(.31,.81,.45)));
        float field=ice ? 1.-abs(2.*folds.b-1.) : .5+.5*sin(12.*facet+4.*noise);
        float band=smoothstep(ice?.85:.59,1.,field);
        vec3 deep=mix(shadowTint,litTint,clamp(facet+.35*pool,0.,1.));
        deep=mix(deep,glowTint,.69*band+.23*crest);
        color=mix(color,deep,compressed);
      }
    }
    if (core>0.) {
      vec3 r=reflect(v,normalize(cross(dFdx(eye),dFdy(eye))));
      float prism=abs(dot(r,vec3(.49,.68,.54)));
      vec3 dense=mix(shadowTint,litTint,.46*light+.52*prism);
      dense+=glowTint*(.35*smoothstep(.68,.93,prism)+.15*folds.g);
      color=mix(color,dense,core);
    }
    color*=mix(.49,1.,smoothstep(0.,14.,d));
    float haze=smoothstep(2.,71.,d);
    gl_FragColor=vec4(mix(color,fogColor,haze),1.);
  }`

function passage(scene,uniforms,random,planet) {
  const giant=planet>=4
  const positions=[],uv=[],indices=[]
  const ring=64, stride=ring+1
  const rings=length+sight+6
  const offset=new Vector3()
  for(let i=0;i<=rings;i++) {
    const s=i-4
    center(s,offset)
    const core=smooth(.245,.282,depth(s)), reunion=smooth(.413,.49,depth(s))
    const roughness=giant ? .033+reunion*.5 : 1-core*.81+reunion*.62
    const radius=8.1 + 1.19*Math.sin(.084*s) + .65*Math.cos(.29*s)+reunion*4.
    for(let j=0;j<=ring;j++){
      const a=tau*j/ring
      if(j===ring) positions.push(...positions.slice(-3*ring,-3*ring+3))
      else {
        const waves=Math.sin(a*3+s*.085)+.64*Math.cos(a*5-s*.197)+.35*Math.cos(a*8+s*.17)
        let r=radius+.79*waves+roughness*(random()-.53)*1.72
        if(giant) {
          const twist=planet===4?.17:planet===5?-.09:planet===6?-.05:.21
          r+=1.13+.93*Math.sin(a*(planet===5 ? 6 : 2)+s*twist)
        } else if(planet===0) r*=1-.12*Math.cos(a*4-s*.031)
        else if(planet===1) r+=.81*Math.sin(a*2+s*.137)
        else if(planet===3) r*=1-.19*Math.cos(a*2+s*.045)
        const local=a+.015*(random()-.5)
        positions.push(offset.x+Math.cos(local)*r*1.09,offset.y+Math.sin(local)*r, -s+(random()-.5)*.42)
      }
      const turn=planet===5 ? -.019 : planet===7 ? .025 : planet===4 ? .016 :.0032
      uv.push(j/ring*4+s*turn,s*.069)
      if (i && j) {
        const k=i*stride+j, a=k-stride-1
        if(random()>.5) indices.push(a,a+1,k,k,k-1,a)
        else indices.push(a,a+1,k-1,k-1,a+1,k)
      }
    }
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  // Average the split normals along the texture wrap.
  const n=geometry.attributes.normal, temp=new Vector3(), end=new Vector3()
  for(let i=0;i<=rings;i++) {
    const j=i*stride
    temp.fromBufferAttribute(n,j).add(end.fromBufferAttribute(n,j+ring)).normalize()
    n.setXYZ(j,temp.x,temp.y,temp.z)
    n.setXYZ(j+ring,temp.x,temp.y,temp.z)
  }
  const wall=new Mesh(geometry,new ShaderMaterial({
    uniforms,side:DoubleSide,vertexShader:passageVertex,fragmentShader:giant?fluidShader:rockShader,
  }))
  wall.frustumCulled=false
  scene.add(wall)
  return s => geometry.setDrawRange(Math.floor(s)*ring*6,(sight+4)*ring*6)
}

// Basalt columns follow the fractured walls. In the inner core the same
// mineral growths develop into clustered blades of faceted iron crystals.
function formations(scene,uniforms,random,planet) {
  const xyz=[], grades=[], ranges=[]
  const point=new Vector3(), lateral=new Vector3(), radial=new Vector3()
  const axis=new Vector3(0,0,1)
  function group(s,a,count,crystal) {
    for (let j=0;j<count;j++) {
      const angle=a+(random()-.5)*.36
      const d=s+(random()-.5)*2.9
      center(d,point)
      radial.set(Math.cos(angle),Math.sin(angle),0)
      lateral.set(-radial.y,radial.x,0)
      const girth=(.32+random()**2*1.14)*(j===0?1.32:1.)*width
      const reach=crystal ? 3.9+random()*2.1 : 4.8+random()*2.55
      const base=crystal?17.65:14.1
      const sweep=(random()-.5)*3, lean=(random()-.5)*2
      const cuts=planet===2 ? (crystal?5:6) : sides
      const phase=random()*tau
      const tint=random()
      function corner(side,dist,size){
        const ang=phase+tau*side/cuts
        const f=(base-dist)/(base-reach)
        return point.clone().addScaledVector(radial,dist)
          .addScaledVector(lateral,sweep*f+size*Math.cos(ang))
          .addScaledVector(axis,lean*f+size*Math.sin(ang))
      }
      const foot=[], top=[]
      const head=crystal ? .76 : planet===3 ? .96 : .5
      for (let k=0;k<cuts;k++) {
        foot.push(corner(k,base,girth*1.6))
        top.push(corner(k,reach+girth*(crystal ? 1.55 : random()*1.9), girth*head))
      }
      const tip=corner(0,reach,0)
      function face(p,q,r,f,accent){
        xyz.push(p.x,p.y,p.z,q.x,q.y,q.z,r.x,r.y,r.z)
        const style=(crystal ? 2 : 0)+accent
        grades.push(f,style,f,style,f,style)
      }
      for(let k=0;k<cuts;k++){
        const next=(k+1)%cuts
        const f=.4*tint+.6*random()
        face(foot[k],top[k],top[next],f,0)
        face(foot[k],top[next],foot[next],f,0)
        face(top[k],tip,top[next],f,1)
      }
    }
  }
  const width=[1.2,.68,1,1.29,1.53,.86,.66,.95][planet]
  const sides=[4,7,5,5,4,6,6,3][planet]
  for(let s=0;s<length+sight+8;s++){
    ranges.push(xyz.length/3)
    if(depth(s)>.397) {
      if (random()<.78) group(s,random()*tau,3+Math.floor(random()*5),true)
    } else if(planet<4 && depth(s)<.267 && random()<.6) {
      group(s,random()*tau,2+Math.floor(random()*3),false)
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(xyz,3))
  geo.setAttribute('uv',new Float32BufferAttribute(grades,2))
  geo.computeVertexNormals()
  const outcrops=new Mesh(geo,new ShaderMaterial({
    uniforms,side:DoubleSide,vertexShader:passageVertex,
    fragmentShader: uniformsGLSL + /* glsl */ `
      void main(){
        vec3 n=normalize(surface);
        if(dot(eye,n)>0.) n=-n;
        vec3 r=reflect(normalize(eye),n);
        float core=step(1.5,coords.y);
        float tip=coords.y-2.*core;
        float diff=clamp(.6*dot(n,normalize(vec3(-.32,.86,-.53)))+.4,0.,1.);
        float glint=pow(abs(dot(r,normalize(vec3(.9,-.4,.32)))),13.);
        float gleam=smoothstep(.36,.7,abs(r.y));
        float t=coords.x;
        float light=.14+.23*t+.49*diff+.15*tip;
        float sparkle=.5+.5*cos(dot(r, vec3(9.,15.,3.)));
        vec3 mineral=mix(vec3(.14,.19,.29),vec3(.31,.067,.024),layer.x)*light;
        mineral+=vec3(.6,.17,.04)*glint*(.23+layer.x*.57);
        mineral+=vec3(.46,.11,.016)*gleam*tip*.4;
        vec3 crystal=mix(vec3(.1,.059,.043),vec3(.88,.674,.37),light);
        crystal+=vec3(.95,.9,.72)*(glint*.91+tip*.26+gleam*.22);
        crystal+=vec3(.03,.20,.36)*step(.68,t)*gleam;
        crystal+=vec3(.52,.41,.36)*pow(sparkle,5.);
        crystal*=mix(vec3(1.,.65,.18),vec3(1.),layer.z);
        if(world!=2.) {
          mineral=mix(shadowTint,litTint,light*.32);
          mineral+=glowTint*(.27*glint+.16*gleam*tip);
          crystal=mix(shadowTint,litTint,light);
          crystal+=glowTint*(glint*.79+tip*.24+gleam*.24+.4*pow(sparkle,5.));
          crystal+=vec3(.18,.23,.28)*step(.65,t)*gleam;
        }
        vec3 color=mix(mineral,crystal,core);
        float d=length(eye);
        color*=.45+.55*smoothstep(2.,10.,d);
        gl_FragColor=vec4(mix(color,fogColor,smoothstep(5.,69.,d)),1.);
      }`,
  }))
  outcrops.frustumCulled=false
  scene.add(outcrops)
  return s => {
    const start=ranges[Math.max(0,Math.floor(s)-6)]
    geo.setDrawRange(start,ranges[Math.floor(s)+sight+4]-start)
  }
}

function sparks(scene,uniforms,random,planet) {
  const positions=[],seeds=[]
  const c=new Vector3(), count=planet===5 ? 16 : 9
  for (let s=0;s<length+sight+4;s++) {
    center(s,c)
    for(let j=0;j<count;j++){
      const a=tau*random(),r=.85+6.8*Math.sqrt(random())
      positions.push(c.x+r*Math.cos(a),c.y+r*Math.sin(a),-s-random())
      seeds.push(random(),random()**4)
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(positions,3))
  geo.setAttribute('seed',new Float32BufferAttribute(seeds,2))
  const points=new Points(geo,new ShaderMaterial({
    blending:AdditiveBlending,transparent:true,depthWrite:false,uniforms,
    vertexShader:/* glsl */`
      attribute vec2 seed;
      varying vec2 shimmer;
      uniform float clock,world;
      uniform vec3 layer;
      void main() {
        vec3 point=position;
        float phase=seed.x*17.+clock*(.4+seed.y);
        point.xy+=.45*vec2(cos(phase),sin(phase));
        if(world>=4.) {
          float swirl=clock*.36+seed.x*6.283;
          point.xy+=vec2(cos(swirl),sin(swirl))*(1.-layer.z);
        }
        vec4 pos=modelViewMatrix*vec4(point,1.);
        float d=max(1.,-pos.z);
        gl_Position=projectionMatrix*pos;
        gl_PointSize=clamp((32.+155.*seed.y)/d,1.7,39.);
        shimmer=vec2((.7+.3*sin(phase*2.))*smoothstep(1.,4.,d)*(1.-smoothstep(24.,54.,d)),seed.y);
      }`,
    fragmentShader:/* glsl */`
      varying vec2 shimmer;
      uniform vec3 layer,glowTint;
      uniform float world;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;
        if(world==5.) q.x*=1.+4.*layer.x*(1.-layer.y);
        float radius=dot(q,q);
        float glow=.45*exp(-4.*radius)+exp(-30.*radius);
        glow+=shimmer.y*exp(-14.*(abs(q.x)+abs(q.y)))*.49;
        vec3 fire=mix(vec3(1.,.37,.057),vec3(1.,.95,.63),layer.z);
        if(world!=2.) fire=glowTint;
        gl_FragColor=vec4(fire,shimmer.x*glow);
      }`,
  }))
  points.frustumCulled=false
  points.renderOrder=2
  scene.add(points)
  return s=>geo.setDrawRange(Math.floor(s)*count,(sight+2)*count)
}

// Broad tapered shafts spill across the mist from oblique wall openings.
function shafts(scene,uniforms,random) {
  const positions=[],uv=[]
  const c=new Vector3()
  for(let s=3;s<length+sight;s+=7+10*random()) {
    center(s,c)
    const a=tau*random(),x=Math.cos(a),y=Math.sin(a)
    function vertex(f,end) {
      const r=9.-end*16., offset=f*(.44+end*2.4)
      positions.push(c.x+x*r-y*offset,c.y+y*r+x*offset,c.z+6*end)
      uv.push(f,end)
    }
    vertex(-1,0);vertex(-1,1);vertex(1,1)
    vertex(-1,0);vertex(1,1);vertex(1,0)
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  const beams=new Mesh(geo,new ShaderMaterial({
    uniforms,blending:AdditiveBlending,depthWrite:false,transparent:true,side:DoubleSide,
    forceSinglePass:true,
    vertexShader: /* glsl */ `
      varying vec2 ray;
      varying float d;
      void main(){
        ray=uv;
        vec4 eye=modelViewMatrix*vec4(position,1.);
        d=-eye.z;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 ray;
      varying float d;
      uniform vec3 layer,glowTint;
      uniform float world;
      void main(){
        float beam=exp(-7.*ray.x*ray.x)*(.77+.11*cos(ray.x*24.)+.12*cos(ray.x*49.));
        float path=smoothstep(2.,8.,d)*(1.-smoothstep(27.,60.,d));
        float fade=(1.-ray.y)*(1.-ray.y)*path;
        vec3 tint=mix(vec3(1.,.42,.10),vec3(1.,.91,.69),layer.z);
        if(world!=2.) tint=glowTint;
        gl_FragColor=vec4(tint,beam*fade*(.44+.25*layer.z));
      }`,
  }))
  beams.renderOrder=1
  scene.add(beams)
}

export function createInterior(planetId=2){
  const scene=new Scene()
  const camera=new PerspectiveCamera(71,1,.1,sight)
  const background=new Color()
  scene.background=background
  const random=seed(4318+(planetId-2)*577)
  const fogColor=new Vector3(),layer=new Vector3(),target=new Vector3()
  const palette=strata[planetId]?.map(row=>row.map(hex=>{
    const {r,g,b}=new Color(hex).convertLinearToSRGB()
    return new Vector3(r,g,b)
  }))
  const colors=[new Vector3(),new Vector3(),new Vector3(),fogColor]
  const uniforms={
    basalt:{value:surfaceMap(planetId>=4)},clock:{value:0},world:{value:planetId},
    shadowTint:{value:colors[0]},litTint:{value:colors[1]},glowTint:{value:colors[2]},
    layer:{value:layer},fogColor:{value:fogColor},
  }
  const draw=[passage,formations,sparks].map(build=>build(scene,uniforms,random,planetId))
  shafts(scene,uniforms,random)

  function update(progress,time,aspect,driftX=0,driftY=0,reduced=false) {
    const s=length*clamp(progress)
    for (const select of draw) select(s)
    const d=depth(s)
    const mantle=smooth(.047,.09,d)
    const metal=smooth(.247,.287,d)
    const solid=smooth(.39,.427,d)
    layer.set(mantle,metal,solid)
    // GLSL colors here are display values, matching the flight renderer.
    if (palette) {
      for(let i=0;i<colors.length;i++) {
        colors[i].copy(palette[0][i]).lerp(palette[1][i],mantle)
          .lerp(palette[2][i],metal).lerp(palette[3][i],solid)
      }
    } else {
      fogColor.set(.77+.21*mantle,.36+.045*mantle+.28*metal+.19*solid,
        .18-.094*mantle+.1*metal+.48*solid)
    }
    background.setRGB(fogColor.x,fogColor.y,fogColor.z).convertSRGBToLinear()
    uniforms.clock.value=reduced ? 0 : time
    if(camera.aspect!==aspect) {
      camera.aspect=aspect
      camera.fov=71+16*clamp(1.1-aspect)
      camera.updateProjectionMatrix()
    }
    center(s,camera.position)
    center(s+18,target)
    camera.position.x+=driftX*1.15
    camera.position.y+=driftY*1.05
    target.x+=driftX*2.65
    target.y+=driftY*2.25
    camera.lookAt(target)
    if(!reduced) camera.rotateZ(.044*Math.sin(s*.062)-driftX*.07)
  }
  update(0,0,1)
  return {scene,camera,update}
}
