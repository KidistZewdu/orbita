import {
  AdditiveBlending, BackSide, BufferGeometry, Color, DirectionalLight, DodecahedronGeometry,
  Float32BufferAttribute, Group, HemisphereLight, InstancedMesh, LineSegments, Mesh,
  MeshBasicMaterial, MeshPhongMaterial, Object3D, PerspectiveCamera, PlaneGeometry, Points,
  Quaternion, RingGeometry, Scene, ShaderMaterial, SphereGeometry, Vector3, WebGLRenderer, DoubleSide,
} from 'three'
import { texture, loadTextures, vertexShader, surfaceShader, haloShader, ringShader } from './globe.js'
import { planets, earthIndex, saturnIndex } from './planets.js'
import { destinations } from './navigation.js'
import { createStarship } from './starship.js'
import { createStation } from './station.js'

const sun = destinations[10].center
const radians = Math.PI/180

function seed(value) {
  return () => (value = value*16807 % 2147483647)/2147483647
}

function lights(scene) {
  const key = new DirectionalLight(0xfff5eb, 3.2)
  key.position.set(-6,6,1.5)
  const rim = new DirectionalLight(0x7ec4ff, 2.4)
  rim.position.set(3,2,-4)
  scene.add(key,rim,new HemisphereLight(0xb3d7ff,0x626286,1.55))
  return {key,rim}
}

// The far layer follows the camera without inheriting its rotation. Points
// nearer to the ship are world-space particles and have visible parallax.
export function deepSky(scene) {
  const sky = new Group()
  scene.add(sky)
  const background = new ShaderMaterial({
    uniforms:{ panorama:{value:null} },side:BackSide,depthWrite:false,
    vertexShader, fragmentShader: `
      varying vec2 coord;
      uniform sampler2D panorama;
      void main() {
        vec3 stars = texture2D(panorama, coord).rgb;
        float dust = exp(-abs(coord.y-.5)*11.);
        vec3 base = mix(vec3(.007,.013,.034),vec3(.033,.075,.154),dust);
        gl_FragColor = vec4(base + stars*vec3(1.25,1.69,2.05),1.);
      }`
  })
  const skyBall = new Mesh(new SphereGeometry(3700,64,48), background)
  skyBall.rotation.set(.13,Math.PI*.5+.3,.43)
  skyBall.renderOrder=-4
  sky.add(skyBall)
  texture('sky.jpg').then(map => { background.uniforms.panorama.value = map })
  const random=seed(793), points=[],light=[]
  for(let i=0;i<17000;i++) {
    const z=random()*2-1, angle=random()*Math.PI*2
    const r=Math.sqrt(1-z*z)
    points.push(r*Math.sin(angle)*3000,r*Math.cos(angle)*3000,z*3000)
    light.push(random()**9,random())
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(points,3))
  geo.setAttribute('star',new Float32BufferAttribute(light,2))
  const starfield=new Points(geo,new ShaderMaterial({
    depthWrite:false,transparent:true,blending:AdditiveBlending,
    vertexShader:`
      attribute vec2 star;
      varying vec2 shine;
      void main() {
        shine=star;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=2.+star.x*10.;
      }`,
    fragmentShader:`
      varying vec2 shine;
      void main(){
        float d = distance(gl_PointCoord, vec2(.5))*2.;
        float intensity = exp(-d*5.) * .45+exp(-d*d*mix(10.,45.,shine.x));
        vec3 hue = mix(vec3(.52,.76,1.),vec3(1.,.8,.64),pow(shine.y,5.));
        gl_FragColor=vec4(hue,(.52 + shine.x)*intensity);
      }`,
  }))
  starfield.renderOrder = -3
  sky.add(starfield)

  const field = new BufferGeometry()
  const lines=[], ends=[]
  for (let i=0;i<950;i++) {
    const x=random()*80, y=random()*80, z=random()*80
    lines.push(x,y,z,x,y,z)
    ends.push(0,1)
  }
  field.setAttribute('position',new Float32BufferAttribute(lines,3))
  field.setAttribute('end',new Float32BufferAttribute(ends,1))
  const trails = new LineSegments(field,new ShaderMaterial({
    transparent:true,depthWrite:false,blending:AdditiveBlending,
    uniforms:{velocity:{value:new Vector3()},intensity:{value:0}},
    vertexShader:`
      attribute float end;
      uniform vec3 velocity;
      uniform float intensity;
      varying float fade;
      void main(){
        vec3 spot = mod(position-cameraPosition,80.)-40.;
        float dist=length(spot);
        fade= (1.-smoothstep(20.,40.,dist))*smoothstep(1.,5.,dist)*intensity*(1.-.86*end);
        gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+spot-velocity*end,1.);
      }`,
    fragmentShader:`
      varying float fade;
      void main(){gl_FragColor=vec4(.61,.82,1.,fade);}
    `
  }))
  trails.frustumCulled=false
  scene.add(trails)
  return (camera,delta,dt,boost,reduced) => {
    sky.position.copy(camera.position)
    const {velocity,intensity}=trails.material.uniforms
    velocity.value.copy(delta).multiplyScalar((.03+boost*.038)/Math.max(.004,dt)).clampLength(0,10)
    intensity.value = reduced ? 0 : Math.min(.65,velocity.value.length()*.49)
    trails.visible = intensity.value>.005
  }
}

function asteroidBelt(scene) {
  const random = seed(5635)
  const rocks = new InstancedMesh(new DodecahedronGeometry(1,0),
    new MeshPhongMaterial({flatShading:true,color:0x9c9185,shininess:2}),2200)
  const tmp = new Object3D()
  for (let i=0;i<rocks.count;i++) {
    const angle=random()*Math.PI*2, radius=138+random()*34
    const size=.035+random()**4*.56
    tmp.scale.set(size,size*(.4+random()),size*.73)
    tmp.position.set(Math.sin(angle)*radius-8,(random()-.5)*13+Math.cos(angle)*17,Math.cos(angle)*radius-17)
    tmp.rotation.set(random()*3,random()*3,random()*3)
    tmp.updateMatrix()
    rocks.setMatrixAt(i,tmp.matrix)
  }
  scene.add(rocks)
}

// Downsample before GPU upload so that all eleven destinations can coexist
// without keeping five full-size Earth maps resident in another renderer.
function shrink(map, max) {
  if (map.image.width<=max) return
  const canvas = document.createElement('canvas')
  canvas.width = max
  canvas.height = Math.round(max*map.image.height/map.image.width)
  canvas.getContext('2d').drawImage(map.image,0,0,canvas.width,canvas.height)
  map.image = canvas
}

function star(scene,body) {
  const material = new MeshBasicMaterial({color:0xffaa43})
  const sphere = new Mesh(new SphereGeometry(body.radius,64,40),material)
  sphere.position.copy(body.center)
  texture('planets/2k_sun.jpg').then(map=>{
    material.color.setRGB(1.12,.89,.46)
    material.map=map
    material.needsUpdate=true
  })
  const halo = new Mesh(new PlaneGeometry(body.radius*9,body.radius*9),new ShaderMaterial({
    transparent:true,depthWrite:false,blending:AdditiveBlending,vertexShader,
    fragmentShader:`
      varying vec2 coord;
      void main(){
        vec2 p=(coord-.5)*9.;
        float h=max(0.,length(p)-1.);
        float haze=(.16*exp(-h)+.56*exp(-6.*h)+.8*exp(-60.*h));
        haze+=.32*exp(-abs(p.y)*55.-abs(p.x)*.65);
        gl_FragColor=vec4(1.,.59,.19,haze*(1.-smoothstep(3.,4.5,length(p))));
      }`
  }))
  halo.position.copy(body.center)
  scene.add(sphere,halo)
  return (camera,time) => {
    halo.lookAt(camera.position)
    sphere.rotation.y=time*.008
  }
}

function buildBody(scene, body) {
  const {id,center,radius}=body
  if (id===10) return star(scene,body)
  if (id===9) {
    const station = createStation()
    station.object.position.copy(center)
    station.object.scale.setScalar(radius)
    scene.add(station.object)
    return (camera,time) => station.update(time)
  }
  const axis = new Group()
  axis.position.copy(center)
  axis.scale.setScalar(radius)
  axis.rotation.order='ZXY'
  axis.rotation.x=(id===2?24:id===5?12:id===4?-7:6)*radians
  axis.rotation.z=(id===5?10:(planets[id]?.tilt ?? -5))*radians
  scene.add(axis)
  const sphere = new Mesh(new SphereGeometry(1,96,64),new MeshBasicMaterial({color:body.tint}))
  axis.add(sphere)
  const worldSun=sun.clone().sub(center).normalize()
  const uniforms={
    sun:{value:new Vector3()},localSun:{value:new Vector3()},time:{value:0},
    tint:{value:new Color(body.tint).convertLinearToSRGB()}
  }
  const defines={FLIGHT:1}
  if(id===earthIndex) defines.EARTH=1
  function makeMaterial(fragmentShader,extra) {
    return new ShaderMaterial({vertexShader,fragmentShader,uniforms,defines,...extra})
  }
  const glow = new Mesh(new PlaneGeometry(3,3),makeMaterial(haloShader,{transparent:true,depthWrite:false}))
  glow.position.copy(center)
  scene.add(glow)
  let ring
  if (id===saturnIndex) {
    ring=new Mesh(new RingGeometry(1.12,2.35,180),makeMaterial(ringShader,{transparent:true,depthWrite:false,side:DoubleSide}))
    ring.rotation.x=-Math.PI/2
    axis.add(ring)
    ring.updateWorldMatrix(true,false)
    uniforms.localSun.value.copy(worldSun).transformDirection(ring.matrixWorld.clone().invert())
  }
  sphere.visible=glow.visible=false
  if(ring) ring.visible=false
  loadTextures(id).then(maps => {
    for(const [key,map] of Object.entries(maps)){
      if (key!=='bands') shrink(map,id===earthIndex?2048:1024)
      uniforms[key]={value:map}
    }
    sphere.material.dispose()
    sphere.material=makeMaterial(surfaceShader)
    sphere.visible=glow.visible=true
    if(ring) ring.visible=true
  }).catch(() => { sphere.visible=true })
  const start=-Math.PI/2-(planets[id]?.angle ?? 0)*radians
  return (camera,time,inverse) => {
    uniforms.sun.value.copy(worldSun).applyQuaternion(inverse)
    uniforms.time.value=time
    sphere.rotation.y=start + time*(id===1 || id===6 ? -.009 : .009)
    const d=glow.position.distanceTo(camera.position)
    glow.lookAt(camera.position)
    glow.scale.setScalar(radius*d/Math.sqrt(Math.max(.01,d*d-radius*radius)))
  }
}

export function createUniverse(canvas) {
  const renderer = new WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
  renderer.autoClear=false
  const scene = new Scene()
  scene.background = new Color(0x030715)
  const camera = new PerspectiveCamera(57,1,.05,4800)
  const sky = deepSky(scene)
  lights(scene)
  asteroidBelt(scene)
  const updates = destinations.map(body=>buildBody(scene,body))
  const deck = new Scene()
  const fill=lights(deck)
  const ship = createStarship()
  deck.add(ship.object)
  const chase = new PerspectiveCamera(35,1,.1,60)
  const previous = new Vector3(), inverse=new Quaternion(), delta = new Vector3()
  let span

  function resize() {
    const w=canvas.clientWidth, h=canvas.clientHeight
    if (!w || !h) return
    const density=Math.min(1.6,devicePixelRatio,Math.sqrt(2250000/(w*h)))
    renderer.setSize(Math.floor(w*density),Math.floor(h*density),false)
    camera.aspect = chase.aspect = w/h
    span = Math.min(.39,(camera.aspect < .9 ? .375 : .255)*camera.aspect)
    chase.updateProjectionMatrix()
  }
  function draw(pilot,dt,time,firstPerson,reduced) {
    camera.position.copy(pilot.position)
    camera.quaternion.copy(pilot.rotation)
    camera.fov = 57 + (reduced?0:pilot.boost*16)
    camera.updateProjectionMatrix()
    inverse.copy(camera.quaternion).invert()
    delta.subVectors(pilot.position,previous)
    sky(camera,delta,dt,pilot.boost,reduced)
    previous.copy(pilot.position)
    updates.forEach(fn=>fn(camera,time,inverse))
    drawScene(scene,camera,pilot,time,firstPerson,reduced)
  }
  const rimColors=[0xff9e5c,0xff6820,0xff7133,0xf74223,0xffb883,0xffde8b,0x70fbff,0x6284ff]
  function drawScene(world,view,pilot,time,firstPerson,reduced,depth=null,planetId=2) {
    renderer.clear()
    renderer.render(world,view)
    if (!firstPerson) {
      const below=depth!==null
      fill.key.color.setHex(below?(planetId>=6?0x92caff:0xffb994):0xfff5eb)
      fill.key.intensity=below?1.7+depth*1.2:3.2
      fill.rim.color.setHex(below?(depth>.81&&planetId===2?0xffde8b:rimColors[planetId]):0x7ec4ff)
      fill.rim.intensity=below?5.7:2.4
      const z = 1/(Math.tan(17.5*radians)*span)
      const bob = reduced?0:Math.sin(time*1.3)*.013
      ship.object.position.set(-pilot.bank*.38,-.433/span+bob,-z)
      ship.object.rotation.set(.35-pilot.throttle*.06,bob+.67*pilot.bank,pilot.bank)
      ship.update(time,pilot.throttle,pilot.boost)
      renderer.clearDepth()
      renderer.render(deck,chase)
    }
  }
  return {draw,drawScene,resize,camera}
}
