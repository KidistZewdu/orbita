import {
  BackSide, BoxGeometry, Color, Data3DTexture, DataTexture, LinearFilter,
  LinearMipmapLinearFilter, Mesh, PlaneGeometry, RepeatWrapping, RGFormat,
  Scene, ShaderMaterial, SphereGeometry, Vector2, Vector3,
} from 'three'

const climates = {
  4: {
    // The Great Red Spot and the surrounding cream and ammonia belts.
    sky: 0x361f3b, haze: 0xffb578, glow: 0xffbe68, light: 0xffebca,
    mid: 0xcf7849, shadow: 0x552a32, eye: 0xb32f17, height: 1, wind: .8,
    sun: [-.346,.164],
    banks: [[-348,-299,362,321],[361,-495,459,391],[-184,-61,204,143],[270,-36,206,117],[-81,-760,387,153]],
  },
  5: {
    sky: 0x292544, haze: 0xffcc8c, glow: 0xffdc81, light: 0xfff1c4,
    mid: 0xd9a660, shadow: 0x624039, eye: 0x914526, height: .72, wind: .53,
    sun: [-.45,.111],
    banks: [[-460,-375,390,261],[-120,-570,436,156],[255,-684,502,110],[271,-144,321,213],[135,-28,119,72]],
  },
  6: {
    sky: 0x092843, haze: 0x8fe5e6, glow: 0x8eecff, light: 0xe0ffff,
    mid: 0x51bbca, shadow: 0x154368, eye: 0x0a617f, height: .58, wind: .42,
    sun: [.49,.087],
    banks: [[-314,-435,574,160,48],[-151,-30,184,88,21],[154,-712,668,102,64],[358,-200,262,176,25],[96,-312,278,103]],
  },
  7: {
    sky: 0x070826, haze: 0x516bca, glow: 0x7ba7ff, light: 0xc6e2ff,
    mid: 0x335ace, shadow: 0x110f42, eye: 0x080f3e, height: 1.17, wind: 1.42,
    sun: [.104,.052],
    banks: [[-496,-521,468,236],[-212,-697,284,366],[329,-357,318,442],[184,-93,215,196],[-26,-918,342,108]],
  },
}

function generator(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}
const smooth = x => x*x*(3-2*x)
const byte = value => Math.max(0, Math.min(255, value*255))

// Periodic turbulence shared by the high cirrus and the lower cloud deck.
function windTexture() {
  const random = generator(7227)
  const n = 512
  const values = new Float32Array(n*n)
  for (let step=64, amplitude=.56; step>=2; step/=2, amplitude*=.57) {
    const size = n/step
    const field = Float32Array.from({length:size*size}, () => random()-.5)
    for (let y=0; y<n; y++) {
      const j = Math.floor(y/step)
      const a = j*size, b = ((j+1)%size)*size
      const v = smooth(y%step/step)
      for (let x=0; x<n; x++) {
        const i = Math.floor(x/step), k = (i+1)%size, u = smooth(x%step/step)
        values[y*n+x] += amplitude*((1-v)*((1-u)*field[a+i]+u*field[a+k])
          + v*((1-u)*field[b+i]+u*field[b+k]))
      }
    }
  }
  const pixels = new Uint8Array(n*n*4)
  for (let i=0;i<n*n;i++) {
    const x=i%n, row=i-x
    pixels[4*i] = byte(.5+values[i])
    pixels[4*i+1] = byte(.5+values[(i+109756)%(n*n)])
    pixels[4*i+2] = byte(.5+5*(values[row+(x+2)%n]-values[row+(x+n-2)%n]))
    pixels[4*i+3] = byte(.5+5*(values[(i+2*n)%(n*n)]-values[(i+n*n-2*n)%(n*n)]))
  }
  const map=new DataTexture(pixels,n,n)
  map.wrapS=map.wrapT=RepeatWrapping
  map.magFilter=LinearFilter
  map.minFilter=LinearMipmapLinearFilter
  map.generateMipmaps=map.needsUpdate=true
  return map
}

// A finite 3D cloud field with a broad base and turbulent thermals. Precompute
// the density and its sunward extinction so flight needs only one 3D lookup
// per sample, even when the observer is inside the cloud.
function thermal(seed) {
  const n=64, slice=n*n, random=generator(seed)
  const density=new Float32Array(n**3)
  for (let b=0;b<65;b++) {
    const x=12+random()*40, z=12+random()*40
    const h=(1-Math.hypot(x-32,z-32)/40)
    const y=11+random()**2*h*40
    const radius=6+random()*10
    for(let k=Math.max(0,Math.floor(z-radius)); k<Math.min(n,z+radius); k++)
      for(let j=Math.max(0,Math.floor(y-radius)); j<Math.min(n,y+radius); j++)
        for(let i=Math.max(0,Math.floor(x-radius)); i<Math.min(n,x+radius); i++) {
          const index=k*slice+j*n+i
          const d=((x-i)**2+(y-j)**2+(z-k)**2)/(radius*radius)
          density[index]=Math.max(density[index],1-d)
        }
  }
  const noise=new Float32Array(n**3)
  for(let step=8, weight=.63; step>=2; step/=2, weight*=.6) {
    const size=1+n/step, layer=size*size
    const grid=Float32Array.from({length:size**3},()=>random()-.5)
    for(let k=0;k<n;k++) for(let j=0;j<n;j++) {
      const block=Math.floor(k/step)*layer+Math.floor(j/step)*size
      const v=smooth(j%step/step), w=smooth(k%step/step)
      for(let i=0;i<n;i++) {
        const a=block+Math.floor(i/step), b=a+size, c=a+layer, d=b+layer
        const u=smooth(i%step/step)
        noise[k*slice+j*n+i]+=weight*((1-w)*((1-v)*(grid[a]*(1-u)+grid[a+1]*u)
          +v*(grid[b]*(1-u)+grid[b+1]*u))+w*((1-v)*(grid[c]*(1-u)+grid[c+1]*u)
          +v*(grid[d]*(1-u)+grid[d+1]*u)))
      }
    }
  }
  const pixels=new Uint8Array(n**3*2)
  for (let k=0;k<n;k++) for (let j=0;j<n;j++) for (let i=0;i<n;i++) {
    const a=k*slice+j*n+i
    const border=Math.min(1,i/6,j/6,k/6,(63-i)/6,(63-j)/6,(63-k)/6)
    density[a] = Math.max(0,density[a]*(1+noise[a]*.65)+noise[a]*.69-.21)*border
    pixels[2*a]=byte(density[a])
  }
  for (let k=0;k<n;k++) for (let j=0;j<n;j++) for (let i=0;i<n;i++) {
    const a=k*slice+j*n+i
    let extinction=0
    for(let s=2;s<30 && i>=s && j+s<n && k>=s;s+=3)
      extinction+=density[a+s*(n-1-slice)]
    pixels[2*a+1]=byte(.09+.82*Math.exp(-extinction*.64)+j*.003+noise[a]*.41)
  }
  const volume=new Data3DTexture(pixels,n,n,n)
  volume.format=RGFormat
  volume.magFilter=volume.minFilter=LinearFilter
  volume.needsUpdate=true
  return volume
}

let weather
const common = /* glsl */`
  uniform vec3 sky, haze, glow, lightColor, mid, shade, eyeColor, sun;
  uniform vec2 eye;
  uniform float time, flash, hemisphere;
  uniform sampler2D wind;
  vec3 samples(float value) {
    return mix(mix(shade, mid, smoothstep(.0,.66,value)), lightColor, smoothstep(.43,1.,value));
  }
  vec3 fogColor(vec3 direction) {
    return haze + glow * .48 * exp(-length(direction-sun)*4.);
  }
`

const skyFragment = /* glsl */`
  ${common}
  varying vec3 ray;
  void main() {
    vec3 d=normalize(ray);
    float y=max(.0,d.y);
    vec3 color=mix(fogColor(d),sky,1.-exp(-4.2*y));
    float delta=length(d-sun);
    float sunGlow=exp(-delta*7.);
    #if PLANET==5
      // Perspective of an inclined ring system, including the Cassini gap.
      float radius=d.y-.17*d.x*hemisphere+.64+.866*d.z;
      float t=radius*5.3+.5;
      float grain=.65+.1*sin(t*125.)+.05*cos(t*310.);
      float band=mix(.52,1.,smoothstep(.17,.22,t))*(1.-.37*smoothstep(.58,.65,t));
      float division=smoothstep(.004,.017,abs(t-.64));
      float ring=smoothstep(.005,.018,t)*(1.-smoothstep(.97,.989,t))*division;
      color=mix(color,vec3(1.,.92,.72),ring*band*grain*smoothstep(.02,.16,y));
    #endif
    #if PLANET==6
      // Translucent folds of polar light, at different apparent heights.
      float w=d.x+.37*d.z+time*.007;
      float curtain=texture2D(wind, vec2(w*.87, .23+y*.019)).r;
      float edge=.19+.065*sin(7.*w)+.041*sin(13.*w)+curtain*.045;
      color+=vec3(.11,1.,.58)*smoothstep(-.027,.01,y-edge)
        *exp(-max(0.,y-edge)*10.)*(.19+curtain*.85);
      color+=vec3(.19,.16,.41)*exp(-abs(y-edge-.09)*21.)*curtain;
    #endif
    vec2 uv=(d.xz/(y+.125)+cameraPosition.xz*.00012)*vec2(.054,.21);
    uv.x+=time*.0019;
    vec2 curl=texture2D(wind,uv*.61).rg-.5;
    float streak=texture2D(wind,uv+curl*.105).g;
    streak+=texture2D(wind,uv*3.5).r*.22;
    color=mix(color,lightColor,smoothstep(.59,1.,streak)*.38*smoothstep(.01,.13,y));
    color+=glow*(sunGlow*.76+exp(-delta*36.));
    color=mix(color,vec3(1.),1.-smoothstep(.013,.016,delta));
    color+=vec3(.37,.49,.91)*flash*exp(-3.*length(d-vec3(.48,.22,-.86)));
    gl_FragColor=vec4(color,1.);
  }
`

const seaFragment = /* glsl */`
  ${common}
  varying vec3 p;
  void main() {
    vec2 plane=p.xz;
    #if PLANET==5 || PLANET==6
      // A low, wavelike jet stream on Saturn, a softer polar drift on Uranus.
      float wave=plane.y+57.*sin(plane.x*.008*hemisphere+.54+time*.01)
                 +19.*sin(plane.x*.016+plane.y*.007);
      vec2 uv=vec2(plane.x*.00026+time*.0024,wave*.0013);
      vec2 shift=texture2D(wind,uv*.66).rg-.5;
      vec4 layer=texture2D(wind,uv+shift*.109);
      float billow=texture2D(wind,uv*3.3+layer.rg*.137+time*.001).g;
      float latitude=wave*.036+shift.y*2.+layer.r*2.;
      #if PLANET==5
        float bands=.13*sin(latitude)+.052*cos(latitude*3.6)+.024*sin(latitude*7.1);
        float density=.39+.36*layer.r+.19*billow+.09*(layer.a-layer.b)+bands;
        vec3 color=samples(density)+glow*.045;
      #else
        float density=.35+.48*layer.r+.095*billow+.041*cos(latitude*.44);
        vec3 color=mix(samples(density),haze,.38);
      #endif
    #else
      vec2 delta=(plane-eye)*vec2(.0046,.0067);
      #if PLANET==7
        delta=mat2(.96,.28,-.28,.96)*delta;
        delta*=vec2(1.22,.93);
      #endif
      float r=length(delta);
      float vortex=exp(-r*r*.61);
      float theta=hemisphere*(5.8*vortex+.028*time);
      float c=cos(theta),s=sin(theta);
      vec2 whirl=mat2(c,-s,s,c)*delta;
      vec2 p0=plane*vec2(.00032,.00091) + vec2(.002*time,0.);
      vec2 uv=mix(p0,whirl*.165,1.-smoothstep(1.8,3.3,r));
      vec2 shift=texture2D(wind,uv*.74).rg-.5;
      uv+=shift*.128;
      vec4 large=texture2D(wind,uv);
      vec4 white=texture2D(wind,uv*3.77+large.rg*.086+time*.0015);
      vec4 detail=texture2D(wind,uv*13.3+white.gr*.067);
      float latitude=plane.y*.022+large.g*3.+shift.y*4.;
      float belt=sin(latitude)*.12+sin(latitude*3.2)*.053;
      float ridges=sin(23.*r+shift.y*5.+whirl.x*6.+large.g*3.);
      float density=.14+.48*large.r+.26*white.r+.21*detail.g
        +.11*(white.a-white.b)+.14*(large.a-large.b);
      density+=mix(belt,.14*ridges,smoothstep(.05,.8,vortex));
      vec3 color=samples(density);
      float storm=1.-smoothstep(.4,1.22,r+shift.y*.35+white.g*.18);
      color=mix(color,eyeColor*(.56+density),storm*.84);
      color+=lightColor*(.15+white.g*.27)*exp(-abs(r-1.05+shift.y*.23)*10.);
    #endif
    vec3 view=p-cameraPosition;
    color+=flash*vec3(.45,.51,.94)*exp(-length(plane-vec2(310.,-420.))*.005);
    color=mix(color,fogColor(normalize(view)),smoothstep(140.,2010.,length(view)));
    gl_FragColor=vec4(color,1.);
  }
`

const vaporFragment = /* glsl */`
  ${common}
  uniform highp sampler3D vapor;
  uniform vec3 volumeSize, center;
  varying vec3 point;
  void main() {
    vec3 fromEye=point-cameraPosition;
    vec3 dir=normalize(fromEye);
    vec3 origin=(cameraPosition-center)/volumeSize;
    vec3 line=dir/volumeSize;
    vec3 ta=(-.5-origin)/line, tb=(.5-origin)/line;
    vec3 lo=min(ta,tb), hi=max(ta,tb);
    float enter=max(0.,max(lo.x,max(lo.y,lo.z)));
    float leave=min(hi.x,min(hi.y,hi.z));
    // Only the part of a thermal above the cloud deck is visible. The rear
    // face of its proxy box may be entirely hidden underneath that deck.
    if (dir.y < -.001) leave=min(leave,max(0.,cameraPosition.y-19.)/-dir.y);
    if (leave<=enter || enter>2200.) discard;
    float segment=(leave-enter)/13.;
    vec3 stepRay=segment*line;
    vec3 start=origin+line*enter;
    vec3 midpoint=start+stepRay*6.5;
    vec2 uv=midpoint.xy+midpoint.zy*vec2(.72,.19);
    vec2 drift=texture2D(wind,uv*.8+time*.0025).rg-.5;
    vec2 wisp=texture2D(wind,uv*3.8-drift*.08).rg-.5;
    vec3 at=start+.5+stepRay*(.5+wisp.x*.55)+vec3(drift*.045+wisp*.018,0.);
    float opacity=0., lit=0.;
    float thickness=min(1.,length(stepRay)*5.7);
    for(int i=0;i<13;i++) {
      vec2 cloud=texture(vapor,at).rg;
      float amount=clamp(cloud.r*(1.+wisp.y*.34)*thickness,0.,1.)*(1.-opacity);
      lit+=amount*cloud.g;
      opacity+=amount;
      at+=stepRay;
    }
    float brightness=lit/max(.001,opacity);
    vec3 color=samples(.2+.79*brightness+wisp.x*.139);
    float scatter=exp(-length(dir-sun)*3.4);
    color+=glow*(scatter*.57+.12)*(1.-opacity*.72);
    color+=flash*vec3(.49,.6,1.)*exp(-length(center.xz-vec2(310.,-420.))*.003);
    float fog=smoothstep(0.,2000.,enter);
    color=mix(color,fogColor(dir),fog);
    gl_FragColor=vec4(color,opacity*(1.-smoothstep(1500.,2200.,enter)));
  }
`

export function createGiant(planetId, farSide=false) {
  const climate=climates[planetId]
  const side=farSide?-1:1
  const scene=new Scene()
  const random=generator(planetId*941+side*106)
  weather??={noise:windTexture(), volumes:[thermal(4093),thermal(7767),thermal(1272)]}
  const rgb=hex=>({value:new Color(hex).convertLinearToSRGB()})
  const uniforms={
    sky:rgb(climate.sky), haze:rgb(climate.haze), glow:rgb(climate.glow),
    lightColor:rgb(climate.light), mid:rgb(climate.mid), shade:rgb(climate.shadow),
    eyeColor:rgb(climate.eye), sun:{value:new Vector3(climate.sun[0]*side,climate.sun[1],-1).normalize()},
    eye:{value:planetId===7?new Vector2(-125*side,-188):new Vector2(115*side,-181)}, hemisphere:{value:side},
    time:{value:0}, flash:{value:0}, wind:{value:weather.noise},
  }
  const defines={PLANET:planetId}
  const dome=new Mesh(new SphereGeometry(1,32,16),new ShaderMaterial({
    uniforms,defines,depthWrite:false,side:BackSide,fragmentShader:skyFragment,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
      }`,
  }))
  dome.frustumCulled=false
  dome.renderOrder=1
  scene.add(dome)
  const terrainHeight=(x,z)=>24+8*Math.sin(.011*x+.017*z+planetId)
    +5*Math.cos(.027*z+.004*x*side)+3*Math.sin(.041*x-.016*z)
  const floor=new PlaneGeometry(7000,7000,300,300)
  floor.rotateX(-Math.PI/2)
  const points=floor.getAttribute('position')
  for(let i=0;i<points.count;i++)
    points.setY(i,terrainHeight(points.getX(i),points.getZ(i)))
  scene.add(new Mesh(floor,new ShaderMaterial({
    uniforms,defines,fragmentShader:seaFragment,
    vertexShader:`
      varying vec3 p;
      void main(){
        p=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
  })))

  const box=new BoxGeometry()
  const thermals=[]
  function cloud(x,z,width,height,base=0) {
    const size=new Vector3(width,height,width*.83)
    const center=new Vector3(x*side,base+height*.5,z)
    const volume=new Mesh(box,new ShaderMaterial({
      transparent:true,depthTest:false,depthWrite:false,side:BackSide,
      uniforms:{...uniforms,center:{value:center},volumeSize:{value:size},
        vapor:{value:weather.volumes[Math.floor(random()*3)]}},
      vertexShader:`
        varying vec3 point;
        void main(){
          point=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
        }`,
      fragmentShader:vaporFragment,
    }))
    volume.position.copy(center)
    volume.scale.copy(size)
    thermals.push(volume)
    scene.add(volume)
  }

  for(const bank of climate.banks) cloud(...bank)
  for(let i=0;i<83;i++) {
    const x=random()*3900-1950, z=random()*3900-1950
    if (Math.abs(x)<570 && z>-950 && z<280) continue
    const width=245+random()*367
    const height=(120+random()**2*352)*climate.height
    cloud(x,z,width,height)
  }

  function update(camera,seconds,reduced) {
    const t=reduced?0:seconds
    uniforms.time.value=t*climate.wind
    for (const volume of thermals)
      volume.visible=volume.position.distanceToSquared(camera.position)<(2200+volume.scale.length()*.5)**2
    if (!reduced && (planetId===4 || planetId===7)) {
      const pulse=(t+planetId)%9.8
      uniforms.flash.value=.61*Math.exp(-((pulse-3)**2)*130)
        +.39*Math.exp(-((pulse-3.35)**2)*43)
    } else uniforms.flash.value=0
  }
  return {scene,terrainHeight,update}
}
