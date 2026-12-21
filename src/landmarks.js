import { BufferGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, DoubleSide, Vector3 } from 'three'

// Coordinates refer to the monument itself, not the centre of its city.
// Heights include pedestals and permanent antennae. All dimensions are metres.
const sites = [
  ['Eiffel Tower',48.85837,2.29448,'FR','Paris',330,138,eiffel],
  ['Big Ben',51.50073,-.12463,'GB','London',96,42,bigBen],
  ['Colosseum',41.89021,12.49223,'IT','Rome',48,119,colosseum],
  ['Leaning Tower of Pisa',43.72295,10.39660,'IT','Pisa',56,42,pisa],
  ['Parthenon',37.97153,23.72673,'GR','Athens',14,58,parthenon],
  ['St. Basil’s Cathedral',55.75252,37.62308,'RU','Moscow',65,78,basil],
  ['Great Pyramid of Giza',29.97923,31.13420,'EG','Giza',139,1140,giza],
  ['Hassan II Mosque',33.60848,-7.63265,'MA','Casablanca',210,194,hassan],
  ['Burj Khalifa',25.19720,55.27438,'AE','Dubai',828,152,burj],
  ['Taj Mahal',27.17515,78.04214,'IN','Agra',73,141,taj],
  ['Tokyo Tower',35.65858,139.74543,'JP','Tokyo',333,105,tokyo],
  ['Taipei 101',25.03397,121.56447,'TW','Taipei',508,89,taipei],
  ['Oriental Pearl Tower',31.23970,121.49981,'CN','Shanghai',468,122,pearl],
  ['Petronas Towers',3.15789,101.71165,'MY','Kuala Lumpur',451.9,128,petronas],
  ['Marina Bay Sands',1.28386,103.86068,'SG','Singapore',207,224,marina],
  ['Sydney Opera House',-33.85678,151.21530,'AU','Sydney',65,137,opera],
  ['Statue of Liberty',40.68925,-74.04450,'US','New York',93,85,liberty],
  ['Empire State Building',40.74844,-73.98566,'US','New York',443.2,86,empire],
  ['Golden Gate Bridge',37.81993,-122.47826,'US','San Francisco',227,1400,goldenGate],
  ['Space Needle',47.62051,-122.34928,'US','Seattle',184,68,spaceNeedle],
  ['CN Tower',43.64257,-79.38706,'CA','Toronto',553.3,108,cnTower],
  ['El Castillo',20.68287,-88.56863,'MX','Chichén Itzá',30,72,castillo],
  ['Christ the Redeemer',-22.95192,-43.21049,'BR','Rio de Janeiro',38,42,redeemer],
]

// Approach from the side that best reveals the silhouette. The local camera
// offset in XZ is (sin(bearing), cos(bearing)) times the approach distance.
const bearings = new Map([
  [eiffel,-.56],[bigBen,-1.02],[colosseum,-.68],[pisa,-1.53],[parthenon,-1.09],
  [basil,-.37],[giza,1.92],[hassan,-.62],[burj,-.68],[taj,.09],[tokyo,-.71],
  [taipei,-.47],[pearl,-.64],[petronas,-.86],[marina,-1.62],[opera,-1.57],
  [liberty,.62],[empire,-.94],[goldenGate,-1.03],[spaceNeedle,-.7],
  [cnTower,-.68],[castillo,-.51],[redeemer,1.29],
])
export const landmarks = sites.map(([name,lat,lon,code,admin,height,radius,build]) =>
  ({name,lat,lon,code,admin,height,radius,bearing:bearings.get(build),kind:'landmark'}))

const pi=Math.PI, tau=2*pi
const {sin,cos}=Math
const white=0xf8f6ec, silver=0xc0cdd1, steel=0x788995, bronze=0x975428, gold=0xecaf49
const glass=0x427994, night=0x223748, mist=0x81b6c6, stone=0xceaa81, shade=0x83624c
const jade=0x77b7a1, patina=0x36766c, cream=0xefdabc, brick=0xa84931
const around = (n,fn) => { for(let i=0;i<n;i++) fn(i*tau/n,i) }
const point = (r,y,t) => [r*sin(t),y,r*cos(t)]
const lerp = (a,b,t) => a+(b-a)*t

// Append every panel directly into one vertex-coloured mesh per landmark.
// Yaw is around +Y, with the front of a local building facing +Z.
function builder() {
  const vertices=[], colors=[], palette=new Map()
  let x0=0,z0=0,yaw=0,c=1,s=0
  function local(x,z,a,draw) {
    const old=[x0,z0,yaw,c,s]
    x0+=x*c+z*s
    z0+=z*c-x*s
    yaw+=a
    c=cos(yaw)
    s=sin(yaw)
    draw()
    ;[x0,z0,yaw,c,s]=old
  }
  function tri(color,a,b,d) {
    if(!palette.has(color)) palette.set(color,new Color(color))
    const tint=palette.get(color)
    for(const [x,y,z] of [a,b,d]) {
      vertices.push(x0+c*x+s*z,y,z0+c*z-s*x)
      colors.push(tint.r,tint.g,tint.b)
    }
  }
  function quad(color,a,b,d,e) {
    tri(color,a,b,d)
    tri(color,a,d,e)
  }
  function loft(color,bottom,top,cap=true) {
    for(let i=0;i<bottom.length;i++) {
      const j=(i+1)%bottom.length
      quad(color,bottom[i],bottom[j],top[j],top[i])
    }
    if(cap) for(let i=1;i<bottom.length-1;i++) {
      tri(color,bottom[0],bottom[i+1],bottom[i])
      tri(color,top[0],top[i],top[i+1])
    }
  }
  function box(color,x,y,z,w,h,d,W=w,D=d) {
    const layer=(y,u,v)=>[[x+u,y,z+v],[x-u,y,z+v],[x-u,y,z-v],[x+u,y,z-v]]
    loft(color,layer(y,w/2,d/2),layer(y+h,W/2,D/2))
  }
  function ring(x,y,z,r,n=16,k=1,offset=0) {
    return Array.from({length:n},(_,i)=>[x+r*sin(tau*i/n+offset),y,z+k*r*cos(tau*i/n+offset)])
  }
  function post(color,x,y,z,r,h,R=r,n=16,k=1) {
    loft(color,ring(x,y,z,r,n,k),ring(x,y+h,z,R,n,k))
  }
  function profile(color,x,z,levels,n=20,k=1) {
    for(let j=1;j<levels.length;j++) {
      const [y,r]=levels[j-1],[Y,R]=levels[j]
      loft(color,ring(x,y,z,r,n,k),ring(x,Y,z,R,n,k),false)
    }
  }
  function oval(color,x,y,z,r,h,d=r,n=12) {
    profile(color,x,z,Array.from({length:9},(_,i)=>{
      const a=i*pi/8
      return [y-h*cos(a),Math.max(.001,r*sin(a))]
    }),n,d/r)
  }
  function bar(color,a,b,w,d=w) {
    const axis=new Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
    const u=axis.clone().cross(Math.abs(axis.y)>.99 ? new Vector3(1,0,0) : new Vector3(0,1,0)).normalize()
    const v=u.clone().cross(axis).multiplyScalar(d/2)
    u.multiplyScalar(w/2)
    const corners=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([m,n]) =>
      [p[0]+m*u.x+n*v.x,p[1]+m*u.y+n*v.y,p[2]+m*u.z+n*v.z])
    loft(color,corners(a),corners(b))
  }
  function faces(w,d,fn) {
    around(4,(a,i)=>{
      const r=(i%2 ? w : d)/2
      local(sin(a)*r,cos(a)*r,a,()=>fn(i%2 ? d : w,i))
    })
  }
  function panel(color,x,y,z,w,h) {
    quad(color,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z])
  }
  function arch(color,x,y,z,w,h) {
    panel(color,x,y,z,w,h-w/2)
    const cy=y+h-w/2
    for(let i=0;i<10;i++) {
      const p=a=>[x+w*.5*cos(a),cy+w*.5*sin(a),z]
      tri(color,[x,cy,z],p(pi*i/10),p(pi*(i+1)/10))
    }
  }
  function finish(name,height,lean=0) {
    for(let i=1;i<vertices.length;i+=3) {
      vertices[i]=Math.max(0,Math.min(height,vertices[i]))
      vertices[i+1]+=lean*vertices[i]
    }
    const geometry=new BufferGeometry()
    geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
    geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
    geometry.computeVertexNormals()
    geometry.computeBoundingBox()
    const group=new Group()
    group.name=name
    group.add(new Mesh(geometry,new MeshStandardMaterial({
      vertexColors:true,roughness:.64,metalness:.08,side:DoubleSide,
    })))
    return group
  }
  return {local,tri,quad,loft,box,ring,post,profile,oval,bar,faces,panel,arch,finish}
}

export function createLandmark(landmark) {
  const site=sites.find(([name])=>name===landmark.name)
  if(!site) throw new Error('Unknown landmark '+landmark.name)
  const b=builder()
  site.at(-1)(b)
  return b.finish(site[0],site[5],b.tilt)
}

// Four separate, curved lattice legs, tied by the observation galleries.
function lattice(b,japan) {
  const {box,bar,post,local}=b
  const levels=japan
    ? [[0,43,12],[47,28,9],[93,18,7],[145,12,5],[205,6.7,4],[249,4.8,3],[278,3,2]]
    : [[0,54,14],[28,42,12],[57,30,11],[116,17,8],[175,10,5.6],[232,6,3.4],[276,4,2.4]]
  const iron=japan ? 0xe54921 : 0x80543c
  const paint=y=>japan && (y>193&&y<217 || y>242&&y<259 || y>127&&y<160) ? white : iron
  around(4,a=>local(0,0,a,()=>{
    box(stone,levels[0][1],0,levels[0][1],19,5,19,16,16)
    for(let i=1;i<levels.length;i++) {
      const [y,r,w]=levels[i-1],[Y,R,W]=levels[i]
      const at=(u,v,t)=>[lerp(r+u*w/2,R+u*W/2,t),lerp(y,Y,t),lerp(r+v*w/2,R+v*W/2,t)]
      const count=Math.ceil((Y-y)/w*.7)
      const tint=paint((Y+y)*.5)
      for(const s of [-1,1]) {
        for(const t of [-1,1]) bar(tint,at(s,t,0),at(s,t,1),Math.max(.63,w*.143))
        for(let j=0;j<count;j++) {
          const t=j/count,u=(j+1)/count
          bar(tint,at(s,1,t),at(-s,1,u),Math.max(.36,w*.081))
          bar(tint,at(1,s,t),at(1,-s,u),Math.max(.36,w*.081))
          if(i>2) {
            const p=at(-1,1,t),q=at(-1,1,u)
            p[0]*=s
            q[0]*=-s
            bar(tint,p,q,Math.max(.52,w*.123))
          }
          const z=at(1,1,t)[2]
          if(s>0 && i>2) bar(tint,[-z,lerp(y,Y,t),z],[z,lerp(y,Y,t),z],w*.185)
        }
      }
    }
    if(!japan) for(let i=0;i<24;i++) {
      const pos=t=>[49*cos(t),9+42*sin(t),51-19*sin(t)]
      const p=pos(i*pi/24)
      bar(iron,p,pos((i+1)*pi/24),2.9)
      if(Math.abs(p[0])<32) bar(iron,p,[p[0],56,32],.86)
    }
  }))
  const platforms=japan ? [[141,36,11],[246,21,6],[275,11,4]] : [[54,74,7],[112,43,7],[273,18,7]]
  for(const [y,w,h] of platforms) {
    box(iron,0,y,0,w,h,w,w*.94,w*.94)
    box(night,0,y+h*.23,0,w+.25,h*.55,w+.25)
    box(japan ? white : bronze,0,y+h*.81,0,w+1,h*.24,w+1)
    b.faces(w,w,width=>{
      for(let i=1;i<12;i++) b.panel(mist,(i/12-.5)*width,y+h*.31,.16,width*.054,h*.31)
    })
  }
  if(japan) {
    for(let i=0;i<8;i++) post(i%2 ? iron : white,0,279+6.75*i,0,4.1-.43*i,6.75,3.66-.43*i,10)
  } else {
    box(iron,0,280,0,10,10,10,7,7)
    post(bronze,0,290,0,4.8,12,2.7)
    post(iron,0,302,0,1.9,28,.29)
    for(let i=0;i<4;i++) post(silver,0,302+i*4,0,2.1,1)
  }
}
function eiffel(b) { b.local(0,0,.58,()=>lattice(b,false)) }
function tokyo(b) { b.local(0,0,-.26,()=>lattice(b,true)) }

function bigBen(b) {
  const {box,post,faces,panel,tri,bar}=b
  const lead=0x384653
  box(stone,0,0,0,12.3,60,12.3)
  for(const y of [4,12,22,32,42,52,59]) box(cream,0,y,0,13,.86,13)
  faces(12.3,12.3,()=>{
    for(let i=-2;i<=2;i++) {
      for(let j=0;j<5;j++) b.arch(shade,2*i,13+9.7*j,.1,.83,8)
      panel(cream,2*i-.74,5,.14,.29,54)
    }
  })
  box(lead,0,60,0,13,13,13)
  faces(13,13,()=>{
    const circle=(r,z,angle)=>[r*sin(angle),66.5+r*cos(angle),z]
    around(48,(a,i)=>{
      tri(gold,circle(0,.16,0),circle(4.4,.16,a),circle(4.4,.16,a+tau/48))
      tri(white,circle(0,.2,0),circle(3.86,.2,a),circle(3.86,.2,a+tau/48))
      if(i%4===0) bar(night,circle(2.83,.28,a),circle(3.66,.28,a),.24,.13)
    })
    bar(lead,circle(0,.41,0),circle(2,.41,-1.03),.34)
    bar(lead,circle(0,.49,0),circle(2.91,.49,1.03),.17)
    for(const s of [-1,1]) box(gold,s*5.73,60,.16,.89,13,.28)
  })
  for(const y of [60,72,74]) box(cream,0,y,0,14,1,14)
  box(lead,0,75,0,13,8,13,5,5)
  box(gold,0,83,0,6,1,6)
  box(lead,0,84,0,5,10,5,.35,.35)
  post(gold,0,94,0,.43,2,.06)
  for(const x of [-6,6]) for(const z of [-6,6]) {
    post(stone,x,74,z,.77,5,.24,6)
    post(gold,x,79,z,.29,1.7,.05)
  }
}

function colosseum(b) {
  const {post,box,local,quad}=b
  b.local(0,0,.48,()=>{
    post(stone,0,0,0,96,2,96,80,.83)
    post(0xb08960,0,2,0,46,.4,46,50,.69)
    for(let j=0;j<9;j++) {
      const r=46+j*3.5
      around(48,a=>{
        const p=(r,a,y)=>[r*sin(a),y,r*.78*cos(a)]
        const t=a+tau/48
        quad(j%2 ? cream : stone,p(r,a,3+j*2),p(r,t,3+j*2),p(r+3.6,t,5+j*2),p(r+3.6,a,5+j*2))
      })
    }
    around(80,(a,i)=>{
      const w=7.4*Math.hypot(cos(a),.83*sin(a))
      const n=sin(a+.72)>.05 ? 4 : sin(a+.72)>-.51 ? 3 : 2
      local(93*sin(a),76*cos(a),Math.atan2(.82*sin(a),cos(a)),()=>{
        for(let j=0;j<n;j++) {
          const y=2+j*11.5
          const tint=(i+j)%4===0 ? 0xb8936f : stone
          box(cream,0,y,0,w+.15,1.5,5)
          box(tint,0,y+1.5,0,w*.32,10,4.1)
          box(cream,0,y+2,2,.99,8.6,1.2)
          box(cream,0,y+10,2,1.77,.72,1.31)
          if(j===3) {
            box(tint,w*.5,y+1.5,0,w*.8,10,3.4)
            if(i%2) b.panel(shade,w*.5,y+4,1.77,1.9,4.2)
          } else {
            for(const s of [-1,1]) for(let k=0;k<4;k++) {
              const pt=t=>[s*(w*.5-w*.34*cos(t)),y+8+3.13*sin(t),1.84]
              const p=pt(k*pi/8),q=pt((k+1)*pi/8)
              quad(tint,p,q,[q[0],y+11.5,1.84],[p[0],y+11.5,1.84])
            }
          }
        }
        box(cream,0,2+n*11.5-.6,0,w+.08,.6,5)
      })
    })
  })
}

function pisa(b) {
  const {post,local}=b
  post(cream,0,0,0,9.55,.6,9.55,32)
  for(let i=0;i<8;i++) {
    const y=i===0 ? .6 : 10+(i-1)*6.4
    const h=i===0 ? 9.4 : i===7 ? 7.6 : 6.4
    const r=i===7 ? 5.68 : 7.78
    post(cream,0,y,0,r+.48,.72,r+.48,32)
    post(i===0 ? stone : shade,0,y+.7,0,r-1.53,h-.7,r-1.53,32)
    around(i===0 ? 15 : 30,t=>local(r*sin(t),r*cos(t),t,()=>{
      post(white,0,y+.69,0,.29,h-1.48,.27,7)
      post(cream,0,y+h-.95,0,.44,.36,.44,7)
    }))
    post(white,0,y+h-.65,0,r+.38,.65,r+.38,32)
  }
  // The tower leans south by just under four degrees.
  b.tilt=.069
}

function parthenon(b) {
  const {box,post,tri,local}=b
  local(0,0,1.39,()=>{
    for(let i=0;i<3;i++) box(cream,0,i*.32,0,33-1.1*i,.32,73-1.1*i)
    box(stone,0,.96,0,18,9.4,49)
    for(let i=0;i<8;i++) for(let j=0;j<17;j++) {
      if(i>0 && i<7 && j>0 && j<16) continue
      const x=(i-3.5)*4.04,z=(j-8)*4.22
      post(cream,x,.96,z,.99,9.2,.76,12)
      post(white,x,10.16,z,.82,.45,1.19,12)
      box(cream,x,10.61,z,2.34,.4,2.34)
    }
    box(stone,0,11,0,31,1.24,70)
    box(cream,0,12.24,0,31.7,.37,70.4)
    for(const s of [-1,1]) {
      tri(cream,[-15.7,12.6,35*s],[15.7,12.6,35*s],[0,14,35*s])
      b.quad(stone,[0,14,-35.2],[0,14,35.2],[15.7*s,12.61,35.2],[15.7*s,12.61,-35.2])
    }
  })
}

// A ringed drum, bulbous dome and the finial above its shoulder.
function onion(b,color,x,y,z,r,h,accent) {
  b.post(gold,x,y,z,r*.83,h*.09,r*.84,24)
  const shape=[[.089,.82],[.16,.94],[.31,1],[.43,.96],[.55,.81],[.71,.45],[.81,.19],[.93,.04]]
  for(let i=1;i<shape.length;i++) {
    const p=(j,a)=>[x+r*shape[j][1]*sin(a+j*.12),y+h*shape[j][0],z+r*shape[j][1]*cos(a+j*.12)]
    around(24,(a,k)=>{
      const A=a+tau/24
      b.quad(accent && k%4<2 ? accent : color,p(i-1,a),p(i-1,A),p(i,A),p(i,a))
    })
  }
  b.post(gold,x,y+h*.91,z,r*.064,h*.09,.04,8)
}

function basil(b) {
  const {box,post,local}=b
  const glazes=[0x369364,0x318fc0,0xc7342b,0x30a083]
  box(cream,0,0,0,47,3,47)
  box(brick,0,3,0,40,11,40)
  function chapel(x,z,r,base,tint,i) {
    local(x,z,0,()=>{
      post(brick,0,3,0,r,base-3,r*.83,8)
      for(const u of [.39,.64,.87,1]) post(cream,0,base*u,0,r*.99,1,r*.99,8)
      around(8,a=>local(r*.8*sin(a),r*.8*cos(a),a,()=>{
        box(cream,0,base*.45,0,.48,base*.52,1.4)
        b.arch(night,r*.33,base*.67,.65,r*.32,base*.17)
      }))
      post(white,0,base,0,r,3,r*.6,8)
      post(tint,0,base+3,0,r*.62,2)
      onion(b,tint,0,base+5,0,r*.91,r*1.95,i%2 ? gold : cream)
    })
  }
  around(8,(a,i)=>chapel(20*sin(a),20*cos(a),i%2 ? 5.7 : 7.6,i%2 ? 21 : 29,glazes[i%4],i))
  post(brick,0,13,0,12,21,10,8)
  for(let j=0;j<7;j++) {
    post(j%2 ? jade : patina,0,34+3.1*j,0,11-j*1.17,3.1,9.9-j*1.17,8)
    post(cream,0,34+3.1*j,0,11.3-j*1.17,.42,11.3-j*1.17,8)
  }
  onion(b,gold,0,55.7,0,3.75,9.3)
}

function giza(b) {
  const {box}=b
  function pyramid(x,z,w,h,fresh=false) {
    const layers=Math.ceil(h/3)
    for(let i=0;i<layers;i++) {
      const span=w*(1-i/layers)
      const tint=fresh && i/layers>.78 ? 0xffe3b0 : [0xdcb177,0xdeae72,0xe2b87f,0xdab078][i%4]
      box(tint,x,i*h/layers,z,span,h/layers,span,Math.max(.12,span-.83*w/layers),Math.max(.12,span-.83*w/layers))
    }
  }
  pyramid(0,0,230.3,139)
  pyramid(-335,347,215.3,136,true)
  pyramid(-574,729,103.5,62)
  for(let i=0;i<3;i++) {
    pyramid(202,-35+i*75,49,31)
    pyramid(-653+52*i,850,38,23)
  }
  // Valley temple and causeway on the eastern slope of Khafre's pyramid.
  box(stone,-193,0,344,52,10,85)
  b.local(67,409,-.25,()=>box(0xd7ac74,0,0,0,492,2,11))
  box(stone,336,0,485,63,11,55)
  // The Sphinx faces east at the foot of the causeway.
  b.local(313,436,pi/2,()=>{
    box(0xd2a168,0,0,-7,19,7,51,14,45)
    b.oval(0xd8aa72,0,7,-11,8,3,21)
    for(const s of [-1,1]) {
      box(stone,6*s,0,22,5.6,3.3,28)
      b.oval(0xdbaf78,6*s,2,36,2.8,1.8,1.9)
    }
    box(0xc19261,0,7,12,15,12,10,10,8)
    b.oval(stone,0,16,16,3.94,4,3.16)
    b.oval(0xbd8454,0,19,12,4.72,1.7,4.61)
  })
}

function hassan(b) {
  const {box,faces,post,local,arch}=b
  local(0,0,.22,()=>{
    box(cream,0,0,0,151,1.5,195)
    box(stone,0,1.5,0,120,22,170)
    faces(120,170,w=>{
      for(let i=0;i<10;i++){
        const x=(i-4.5)*w/10
        box(cream,x,1.5,0,w*.089,23,2)
        arch(patina,x,1.6,1.12,w*.071,19.8)
        arch(night,x,1.6,1.18,w*.051,17)
      }
    })
    for(const x of [-42,0,42]) box(patina,x,23,0,42,9,172,8,150)
    local(-50,72,0,()=>{
      box(cream,0,0,0,25,154,25)
      faces(25,25,()=>{
        for(let i=0;i<4;i++) {
          arch(patina,0,33+i*27,.1,17,24)
          arch(stone,0,34+i*27,.2,15,21)
          for(const x of [-4,0,4]) arch(night,x,36+i*27,.3,2.4,13)
        }
      })
      box(jade,0,142,0,26,10,26)
      box(gold,0,151,0,30,3,30)
      box(cream,0,154,0,17,32,17)
      box(patina,0,186,0,22,13,22,2,2)
      for(let i=0;i<3;i++) b.oval(gold,0,200+i*3,0,2.1-i*.5,1.74)
      post(gold,0,199,0,.6,11,.07)
    })
  })
}

function taj(b) {
  const {box,post,faces,arch}=b
  box(cream,0,0,0,106,2,106)
  box(white,0,2,0,96,5.1,96)
  box(0xf0eadd,0,7,0,57,24.5,57)
  faces(57,57,()=>{
    for(const x of [-21,-14,14,21]) {
      for(const y of [8,19.5]) {
        arch(stone,x,y,.13,5.5,10.4)
        arch(shade,x,y+.62,.17,4.5,9.1)
        arch(night,x,y+.73,.22,2.5,6.7)
      }
    }
    box(white,0,7,1,21,29,6)
    arch(stone,0,8,4.08,16.6,25)
    arch(0x705950,0,8,4.13,15.2,24)
    arch(night,0,8,4.19,8,14)
    for(const s of [-1,1]) {
      box(cream,9*s,7,4.05,.58,28,.41)
      post(white,10*s,34,3,.71,5,.26,8)
    }
  })
  post(cream,0,31,0,17,7.2,16.8,32)
  onion(b,white,0,38,0,18,35)
  for(const x of [-1,1]) for(const z of [-1,1]) {
    const X=x*43,Z=z*43
    post(cream,20*x,31,20*z,5.2,5.6,4.8,12)
    onion(b,white,20*x,36.5,20*z,5,10.7)
    post(white,X,7,Z,3,33,1.71)
    for(const y of [17,28,39]) post(cream,X,y,Z,3.3,1.3)
    post(stone,X,40,Z,1.9,4)
    onion(b,white,X,44,Z,2.8,5.4)
  }
  box(0xda9b78,0,0,90,24,.3,76)
  box(cream,0,.3,90,13,.17,76)
  box(0x54a8bc,0,.47,90,11,.05,76)
}

function burj(b) {
  const {post,local,box}=b
  post(silver,0,0,0,70,12,66,24)
  // Three buttressed wings spiral inward at successively higher setbacks.
  around(3,(a,j)=>local(0,0,a,()=>{
    for(let i=0;i<9;i++) {
      const r=17-i*1.03,d=49-i*5.6
      const y=i===0 ? 12 : 12+57*i+18*j
      const h=i===0 ? 57+18*j : 57
      box(glass,0,y,d*.5,r*2,h,d)
      post(i%2 ? glass : 0x638fa5,0,y,d,r,h,r,16)
      for(let k=1;k<=8;k++) post(k===8 ? silver : mist,0,y+k*h/8-1.05,d,r+.31,1.05,r+.31,16)
      for(const s of [-1,1]) {
        for(let k=0;k<4;k++) box(silver,r*s,y,d*k/4,.85,h,1.1)
        box(silver,r*s*.68,y,d+r*.72,1.12,h,1.25)
      }
    }
  }))
  for(let i=0;i<7;i++) {
    const r=12.3-i*1.45
    post(silver,0,509+i*26,0,r,26)
    post(glass,0,511+i*26,0,r+.11,18)
  }
  post(silver,0,691,0,4.5,137,.23)
  for(let i=0;i<5;i++) post(steel,0,690+16*i,0,5-i*.72,3)
}

function taipei(b) {
  const {box,bar,post,faces}=b
  const emerald=0x257f81
  box(patina,0,0,0,92,101,92,59,59)
  for(let i=0;i<9;i++) box(mist,0,i*11,0,93-3.61*i,1.3,93-3.61*i)
  const step=41.6
  for(let i=0;i<8;i++) {
    const y=100+i*step
    box(emerald,0,y,0,57,step,57,71,71)
    for(let k=1;k<8;k++) {
      const w=58+14*k/8
      box(k===7 ? patina : mist,0,y+k*step/8,0,w,1,w)
    }
    box(jade,0,y+step-2,0,73,2.4,73)
    faces(57,57,()=>{
      for(let j=-4;j<=4;j++) bar(silver,[j*6.95,y,.65],[j*8.73,y+step,7.64],1.26)
      b.oval(gold,0,y+step-4,8,2.8,3,.9,8)
    })
  }
  box(mist,0,432,0,29,17,29,33,33)
  box(emerald,0,449,0,22,15,22)
  post(silver,0,464,0,3,44,.28)
}

function pearl(b) {
  const {post,oval,bar}=b
  post(steel,0,0,0,67,17,61,24)
  around(3,a=>{
    bar(silver,point(76,1,a),point(16,114,a),11)
    const [x,,z]=point(17,0,a)
    post(cream,x,0,z,5,283,5,12)
    for(let j=0;j<5;j++) oval(0xb65374,x,143+j*21,z,8,6,8,10)
  })
  for(const [y,r] of [[91,25],[267,22.3],[350,7.5]]) {
    oval(0xbf4565,0,y,0,r,r,r,24)
    post(silver,0,y-.33*r,0,r*1.045,r*.66,r*1.045,32)
    post(0x62396c,0,y-r*.23,0,r*1.07,r*.46,r*1.07,32)
    for(let k=-5;k<=5;k++) {
      const t=k*.24
      post(cream,0,y+r*sin(t),0,r*cos(t)+.25,.4,r*cos(t)+.25,32)
    }
  }
  post(silver,0,276,0,6,75,4.5)
  for(let i=0;i<10;i++) post(i%2 ? brick : white,0,355+i*11.3,0,3.8-.34*i,11.3,3.46-.34*i)
}

function petronas(b) {
  const {local,box,post,bar}=b
  local(0,0,-.69,()=>{
    for(const s of [-1,1]) local(s*38,0,0,()=>{
      post(silver,0,0,0,34,15,32,24)
      for(const [y,h,r] of [[15,113,28],[128,82,26],[210,72,23],[282,50,19],[332,38,15],[370,18,11]]) {
        for(const a of [0,pi/4]) local(0,0,a,()=>{
          box(glass,0,y,0,1.62*r,h,1.62*r)
          const floors=Math.round(h/5.8)
          for(let i=1;i<=floors;i++) box(silver,0,y+h*i/floors-1.33,0,r*1.68,1.33,r*1.68)
          for(const x of [-1,1]) for(const z of [-1,1]) box(white,x*.8*r,y,z*.8*r,1.74,h,1.74)
        })
      }
      post(silver,0,388,0,12,18,6,12)
      post(steel,0,406,0,3,45.9,.22)
      for(let j=0;j<6;j++) post(silver,0,408+5*j,0,5.51-j*.54,2.2)
    })
    box(silver,0,168,0,44,10,8)
    box(steel,0,170,0,44,5.8,8.4)
    for(const s of [-1,1]) for(const z of [-3,3]) bar(white,[0,168,z],[s*20,139,z],2.1)
  })
}

function marina(b) {
  const {local,box,bar,post,oval}=b
  local(0,0,1.16,()=>{
    for(const x of [-107,0,107]) {
      const reach=y=>15+33*(1-y/187)**2
      for(let i=0;i<11;i++) {
        const y=i*17,t=y+17
        box(glass,x,y,0,76,17,2*reach(y),76,2*reach(t))
        for(const side of [-1,1]) {
          const z=y=>side*(reach(y)+.2)
          for(let k=-4;k<=4;k++) bar(white,[x+9.45*k,y,z(y)],[x+9.45*k,t,z(t)],1.8)
          for(let j=1;j<=4;j++) box(steel,x,y+j*4.2,z(y+j*4.2),76,.56,1.4)
          for(const v of [-1,1]) {
            bar(mist,[x+side*38,y,v*z(y)*.67],[x+side*38,t,v*z(t)*.67],1.32)
          }
        }
      }
    }
    box(white,0,185,0,309,13,43,330,45)
    for(const s of [-1,1]) {
      post(white,s*165,185,0,13,13,24,20,.97)
      oval(cream,s*167,195,0,25,4,23)
    }
    box(0x61b6c4,-40,198,6,151,1,14)
    box(0x659a50,24,198,-9,272,1,15)
    for(let i=-10;i<=14;i++) {
      post(shade,i*11,199,-10,.54,5,.47,6)
      oval(i%2 ? 0x448052 : 0x689442,i*11,204,-10,4.2,3,3.4,7)
    }
  })
}

// Vaulted shells over two concert halls. Each shell lofts two curved panels
// between a low heel and the high ridge above the glazed end wall.
function opera(b) {
  const {local,box,quad,tri,bar}=b
  local(0,0,-.28,()=>{
    box(stone,0,0,0,117,6,181,112,175)
    box(0xd1ac8b,0,6,0,111,6,151)
    for(let i=0;i<16;i++) box(cream,0,i*.73,98-i*1.76,86,.74,2.14)
    function shell(x,z,w,length,h,a) {
      local(x,z,a,()=>{
        const point=(u,t,s)=>[
          s*w*u*(.57+.43*t),
          12+h*(1-u**1.84)*Math.sin(t*pi*.51),
          length*(.35-t)+u*u*8,
        ]
        for(const s of [-1,1]) {
          for(let j=0;j<9;j++) for(let k=0;k<8;k++) {
            const p=(u,t)=>point((j+u)/9,(k+t)/8,s)
            quad(j%2 ? white : 0xe8e6db,p(0,0),p(1,0),p(1,1),p(0,1))
            if(j%2===0) bar(0xe6d5bd,p(0,0),p(0,1),.36)
          }
          for(let k=0;k<12;k++) {
            const p=point(k/12,1,s),q=point((k+1)/12,1,s)
            const foot=[p[0],12,p[2]+5],end=[q[0],12,q[2]+5]
            quad(0x383036,p,q,end,foot)
            bar(bronze,p,foot,.39)
            bar(white,p,q,.65)
          }
          tri(shade,point(0,1,s),[0,12,-.65*length+5],point(1,1,s))
        }
      })
    }
    for(const [x,z,k] of [[-23,-34,1],[24,-19,.83]]) {
      shell(x,z,24*k,58*k,53*k,0)
      shell(x,z+28,23*k,44*k,41*k,0)
      shell(x,z+49,21*k,33*k,28*k,pi)
    }
    shell(25,52,15,23,18,pi)
  })
}

function liberty(b) {
  const {local,loft,box,post,ring,oval,bar}=b
  local(0,0,.78,()=>{
    const star=r=>Array.from({length:22},(_,i)=>point(r*(i%2 ? 1 : .72),0,tau*i/22))
    const fort=star(48)
    loft(shade,fort,fort.map(([x,,z])=>[x,8,z]))
    for(let i=0;i<22;i++) {
      const top=j=>[fort[j%22][0],8,fort[j%22][2]]
      bar(stone,top(i),top(i+1),1.29)
    }
    box(stone,0,8,0,29,7,29,23,23)
    box(cream,0,15,0,23,17,23,18,18)
    box(shade,0,32,0,19,3,19)
    box(cream,0,35,0,19,10,19)
    box(stone,0,45,0,21,2,21)
    b.faces(19,19,()=>{
      for(let i=-2;i<=2;i++) b.arch(night,i*3.17,36,.14,1.73,6.81)
    })
    const robe=[[47,8,0],[54,7.4,.7],[64,5.7,1.21],[70,5.25,.59],[75,6.9,0],[77,3.9,0]]
    for(let i=1;i<robe.length;i++) {
      const row=([y,r,x])=>ring(x,y,0,r,18,.74)
      loft(jade,row(robe[i-1]),row(robe[i]))
    }
    for(let j=-4;j<=4;j++) bar(0x569b8b,[j*1.68,47,5.84-j*j*.163],[j+1.6,68,4-j*j*.094],.48)
    for(let j=0;j<4;j++) bar(patina,[-4.74,74-j*1.3,3.42],[4,68-j*1.65,3.86],.73)
    post(patina,0,75,0,1.55,4)
    oval(patina,0,79,-.49,2.74,3.41,2.2)
    oval(0x8fc3aa,0,79,1.06,2.13,2.69,1.83)
    oval(jade,0,78.99,2.83,.35,.54,.39,7)
    post(jade,0,80.4,0,3.24,1.25,2.92)
    for(let j=-3;j<=3;j++) {
      const a=j*pi/7
      b.tri(0x508b7d,[2.45*sin(a)-.62,81,0],[2.45*sin(a)+.62,81,0],[5*sin(a),81+4*cos(a),0])
    }
    bar(jade,[-4,73,0],[-8,78,.23],3.5)
    bar(0x87baa1,[-8,78,.23],[-8.7,87,1.32],2.26)
    post(patina,-8.7,85,1.32,.84,4.42)
    post(jade,-8.7,88.86,1.32,1.15,1.08,2.14)
    oval(gold,-8.7,91,1.32,1.2,1.4)
    post(gold,-8.7,91,1.32,1.16,2,.06,8)
    bar(jade,[4.5,73,0],[7.8,68,2],3.1)
    bar(patina,[6.81,67,3.33],[5.16,74,4.1],4.47,1.1)
    bar(jade,[7.21,68,2.62],[7.33,70,4.38],1.6)
  })
}

function empire(b) {
  const {local,box,post,panel,faces}=b
  local(0,0,-.49,()=>{
    for(const [y,h,w,d] of [[0,22,124,57],[22,34,106,54],[56,40,79,51],[96,167,56,46],[263,35,49,38],[298,19,42,32],[317,13,33,24]]) {
      box(cream,0,y,0,w,h,d)
      faces(w,d,width=>{
        const n=Math.floor(width/3.19)
        for(let i=0;i<n;i++) panel(0x394b55,((i+.5)/n-.5)*width,y+1,.21,1.68,h-3)
        for(let k=1;k<h/4;k++) panel(stone,0,y+k*4,.25,width,.54)
        for(const s of [-1,1]) box(cream,s*width*.41,y,.33,2.4,h,1.15)
      })
      box(white,0,y+h-.82,0,w+1.68,1,d+1.68)
    }
    post(silver,0,330,0,14,19,9,12)
    post(steel,0,349,0,8,25,6)
    post(mist,0,373,0,7.44,8)
    post(white,0,381,0,3.5,62.2,.23)
    for(let i=0;i<9;i++) post(steel,0,391+i*5,0,4.23-i*.34,1.9)
  })
}

function goldenGate(b) {
  const {local,box,bar}=b
  const red=0xc74424
  local(0,0,.205,()=>{
    box(0x546474,0,65,0,28,2,2736)
    for(const x of [-9,-3,3,9]) box(cream,x,67,0,.22,.04,2736)
    for(const s of [-1,1]) {
      const z=s*640
      box(stone,0,0,z,50,14,38,46,36)
      for(const x of [-1,1]) {
        box(red,x*16,14,z,9,213,15,6,10)
        for(const sign of [-1,1]) box(0xf56c3a,x*16+sign*2,14,z,1,213,14)
      }
      for(const y of [39,60,98,139,181,218]) {
        box(red,0,y,z,35,8,9)
        for(let i=-5;i<=5;i++) box(0x9f3121,i*2.5,y+1.2,z,1.81,5.72,9.1)
      }
      for(const x of [-13,13]) {
        box(red,x,59,s*684,1.25,2.44,1368)
        box(red,x,67,s*684,1.75,1.78,1368)
        const height=t=>t<640 ? 76+147*(t/640)**2 : 223-157*(t-640)/728
        for(let i=0;i<68;i++) {
          const a=i*20,b=a+20
          bar(red,[x,height(a),s*a],[x,height(b),s*b],1.77)
          bar(red,[x,67,s*a],[x,height(a),s*a],.64)
          bar(red,[x,60,s*a],[x,67,s*b],1.15)
          bar(red,[x,67,s*a],[x,60,s*b],1.15)
        }
      }
    }
  })
}

function spaceNeedle(b) {
  const {bar,post}=b
  post(stone,0,0,0,23,3,20,18)
  post(steel,0,3,0,4.3,143,4.3,10)
  around(3,a=>{
    for(const s of [-1,1]) {
      bar(white,point(19,3,a+.19*s),point(5,98,a+.27*s),2.4)
      bar(white,point(5,98,a+.27*s),point(15,140,a+s*.18),2.4)
    }
  })
  for(const [t,y,h,r,R] of [
    [silver,139,6,10,23],[glass,145,5,23,19],[white,150,2,21,18],
    [night,152,4,18,16],[white,156,3,19,10],[0xed7a3c,159,5,10,2],[silver,164,20,1.6,.24],
  ]) post(t,0,y,0,r,h,R,24)
}

function cnTower(b) {
  const {post,local,box}=b
  post(silver,0,0,0,19,340,8,24)
  around(3,a=>local(0,0,a,()=>{
    box(white,0,0,12,16,335,42,5,7)
    box(night,0,0,9,4,335,40,2,8)
  }))
  for(const [t,y,h,r,R] of [
    [silver,329,13,13,29],[night,342,5,29,28],[silver,347,3,28,26],
    [glass,350,5,26,25],[white,355,5,25,20],[silver,360,88,7,5],
    [night,448,6,9,8],[white,454,4,8,6],[silver,458,95.3,4,.72],
  ]) post(t,0,y,0,r,h,R,32)
  for(let i=0;i<8;i++) post(brick,0,464+i*10,0,4.2-i*.34,4.3,4-i*.34,16)
}

function castillo(b) {
  const {box,faces,bar,panel}=b
  for(let i=0;i<9;i++) {
    const w=55.4-i*3.99
    box(0xc2b391,0,i*2.67,0,w,2.67,w,w-1,w-1)
    box(0x857962,0,i*2.67+2.3,0,w-.7,.4,w-.7)
  }
  box(cream,0,24,0,13,6,13)
  faces(13,13,()=>{
    panel(night,0,24,.13,5.84,4.7)
    for(const x of [-1,1]) box(stone,x*1.45,24,.3,.57,4.7,.8)
    box(stone,0,21.3,3.3,8.2,2.77,6.6)
    for(let i=0;i<91;i++) box(stone,0,24*i/91,24.5-i*.202,7.1,.32,.37)
    for(const x of [-3.89,3.89]) bar(cream,[x,.53,24.62],[x,24.51,6.19],.99)
  })
}

function redeemer(b) {
  const {local,box,oval,bar,post,loft,ring}=b
  local(0,0,1.43,()=>{
    post(0x8a8a75,0,0,0,8,8,6,8)
    loft(silver,ring(0,8,0,5.9,12,.64),ring(0,28,0,3.69,12,.77))
    loft(0xdae0d9,ring(0,25,0,4,12,.75),ring(0,32,0,3.8,12,.75))
    for(const s of [-1,1]) {
      const sleeve=(x,lo,hi,d)=>[[s*x,lo,d],[s*x,hi,d],[s*x,hi,-d],[s*x,lo,-d]]
      loft(0xe5e4dd,sleeve(2,23,32,2.1),sleeve(11.48,27.37,31.69,1.1))
      bar(silver,[s*11.3,30,0],[s*14,30.5,.1],.82,1.39)
      box(white,s*13.51,30.48,.4,.41,.54,.74)
      for(let i=0;i<4;i++) bar(0xbec8c9,[s*(.53+i*1.43),8,3.29-i*.43],[s*(.41+i*.86),27,2.68-i*.16],.46)
    }
    post(silver,0,30.8,0,1.36,3.5)
    oval(steel,0,35.8,-.25,1.68,2.2,1.57)
    oval(0xe6e4dc,0,35.3,.62,1.45,1.94,1.29)
    oval(cream,0,35,1.81,.31,.64,.33,7)
    oval(0x929e9f,0,33.97,1.31,.95,.86,.46)
    for(const s of [-1,1]) {
      bar(0xb2bab7,[s*1.12,35.79,1.45],[s*.22,35.64,1.9],.15)
      bar(0x74807b,[s*.87,35.47,1.59],[s*.33,35.41,1.86],.085)
      bar(0xb9c5c4,[s*1.03,30,2.77],[s*8.91,28.07,1.53],.31)
      bar(0xb9c5c4,[s*1.35,30.67,2.71],[s*9.24,29.71,1.56],.23)
      bar(0xb9c5c4,[s*.85,30.8,2.7],[s*.18,26.1,2.78],.34)
    }
  })
}
