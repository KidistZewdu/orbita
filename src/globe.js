import {
  ClampToEdgeWrapping, DoubleSide, Group, Mesh, OrthographicCamera,
  PlaneGeometry, RepeatWrapping, RingGeometry, Scene, ShaderMaterial,
  SphereGeometry, TextureLoader, Vector3, WebGLRenderer,
} from 'three'
import { planets, earthIndex, saturnIndex } from './planets.js'

export const vertexShader = /* glsl */ `
  varying vec2 coord;
  varying vec3 norm;
  varying vec3 toEye;
  varying vec3 pos;
  void main() {
    coord = uv;
    norm = normalMatrix * normal;
    toEye = -(modelViewMatrix * vec4(position, 1.)).xyz;
    pos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

// Work in the source maps' display space for direct control over the grade.
// The sun direction is fixed to the camera while the surface rotates under it.
export const surfaceShader = /* glsl */ `
  varying vec2 coord;
  varying vec3 norm;
  varying vec3 toEye;
  uniform sampler2D surface;
  uniform vec3 sun;
  uniform vec3 tint;
  uniform float time;
  #ifdef EARTH
    uniform sampler2D clouds;
    uniform sampler2D water;
    uniform sampler2D night;
    uniform sampler2D relief;
  #endif
  void main() {
    vec3 n = normalize(norm);
    #ifdef FLIGHT
      vec3 eye = normalize(toEye);
    #else
      vec3 eye = vec3(0.,0.,1.);
    #endif
    float facing = max(0., dot(n,eye));
    float edge = 1. - facing;
    float diffuse = dot(n, sun);
    float light = smoothstep(-.16,.24,diffuse);
    vec3 base = texture2D(surface, coord).rgb;
    vec3 color;

    #ifdef EARTH
      vec2 cloudUV = coord + vec2(time * .00045, 0.);
      float vapor = texture2D(clouds,cloudUV).r;
      float shadow = texture2D(clouds,cloudUV - vec2(.0015, .0016)).r;
      float ocean = texture2D(water,coord).r;
      vec3 cities = texture2D(night,coord).rgb;
      vec3 mountain = texture2D(relief,coord).rgb - .5;
      float reliefLight = clamp(dot(mountain.xy, vec2(1.8, -2.2)), -.25, .26);

      vec3 landColor = pow(base, vec3(1.10,1.06,1.04)) * vec3(.91, .92, .94);
      vec3 seaColor = base * vec3(.14,.51,.82) + vec3(0.,.035,.085);
      float spec = pow(max(0., dot(n, normalize(sun + eye))), 24.);
      seaColor += spec * vec3(.36,.40,.45);
      vec3 albedo = mix(landColor * (1. + reliefLight), seaColor, ocean);
      albedo *= (1. - .55 * shadow);
      float cover = smoothstep(.025,.88, vapor);
      albedo = mix(albedo, vec3(1.,1.,1.) * (.84+.28*vapor), cover);
      vec3 day = albedo * (.39 + .80*sqrt(max(0.,diffuse)));
      day += vec3(.012,.045,.101) * (1.-.45*cover);
      day *= mix(vec3(.46,.61,.86), vec3(1.), smoothstep(-.06,.45,diffuse));

      vec3 cityLight = max(cities - vec3(.065,.071,.108), 0.);
      vec3 darkness = vec3(.012,.022,.05) + albedo * vec3(.04,.06,.095);
      darkness += vec3(2.45,1.93,1.36) * cityLight * (1.-.45*cover);
      color = mix(darkness, day, light);
      float skyLight = smoothstep(-.36,.8,diffuse);
      color = mix(color, vec3(.11,.42,.86), pow(edge,2.) * (.09+.78*skyLight));
      color += vec3(.3,.62,1.) * pow(edge,4.) * (.08+1.36*skyLight);
      color += vec3(.72,.86,1.) * pow(edge,12.) * (.05 + skyLight);
    #else
      float shade = pow(max(diffuse,0.), .46);
      color = base * mix(.071, .44+shade*.73, light);
      color += tint * (.02 + .58 * pow(edge,3.5) * smoothstep(-.3,1.,diffuse));
      color += vec3(.001,.007,.018);
    #endif
    gl_FragColor = vec4(color,1.);
  }
`

export const haloShader = /* glsl */ `
  varying vec3 pos;
  uniform vec3 sun;
  uniform vec3 tint;
  void main(){
    float r = length(pos.xy);
    float d = max(0., r - 1.);
    float brightness = smoothstep(-.39,.98,dot(pos.xy/r, sun.xy));
    #ifdef EARTH
      vec3 color = mix(vec3(.09,.31,.96), vec3(.61,.88,1.), exp(-d*84.));
      float alpha = (.82*exp(-d*77.)+.33*exp(-d*16.)+.17*exp(-d*5.)) * (.078 + 1.36*brightness);
    #else
      vec3 color = tint;
      float alpha = (.55*exp(-d*105.)+.24*exp(-d*18.)+.065*exp(-d*6.)) * (.05 + brightness);
    #endif
    gl_FragColor = vec4(color,clamp(alpha,0.,1.) * (1.-smoothstep(.32,.5,d)));
  }
`

export const ringShader = /* glsl */ `
  varying vec3 pos;
  uniform sampler2D bands;
  uniform vec3 localSun;
  void main(){
    float r = (length(pos.xy) - 1.12) / 1.23;
    vec4 ice = texture2D(bands, vec2(r,.5));
    float along = dot(pos,localSun);
    float distanceToShadow = length(pos-along*localSun);
    float light = along < 0. ? smoothstep(.98,1.04,distanceToShadow) : 1.;
    gl_FragColor = vec4(ice.rgb * (.12 + 1.5*light), ice.a);
  }
`
const loader = new TextureLoader()
const radians = Math.PI/180

export async function texture(url, repeat = true) {
  const map = await loader.loadAsync('./textures/' + url)
  map.wrapS = repeat ? RepeatWrapping : ClampToEdgeWrapping
  map.anisotropy = 2
  return map
}

const maps = {
  surface: 'earth/day.jpg', clouds: 'earth/clouds.jpg', water: 'earth/water.png',
  night: 'earth/night.jpg', relief: 'earth/normal.jpg',
}

export async function loadTextures(index) {
  if (index === earthIndex) {
    const entries = await Promise.all(Object.entries(maps).map(async ([key, file]) => [key, await texture(file)]))
    return Object.fromEntries(entries)
  }
  const key = index === 8 ? 'moon' : index === 1 ? 'venus_atmosphere' : planets[index].name.toLowerCase()
  const [surface, bands] = await Promise.all([
    texture('planets/2k_' + key + '.jpg'),
    index === saturnIndex ? texture('planets/2k_saturn_ring_alpha.png', false) : null,
  ])
  return bands ? { surface, bands } : { surface }
}

export function createGlobe(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  const scene = new Scene()
  const camera = new OrthographicCamera(-1.5,1.5,1.5,-1.5,.1,15)
  camera.position.z = 6
  const root = new Group()
  scene.add(root)
  const axis = new Group()
  root.add(axis)
  const mesh = new Mesh(new SphereGeometry(1, 144, 96))
  const halo = new Mesh(new PlaneGeometry(3,3))
  halo.position.z = -1.1
  const rings = new Mesh(new RingGeometry(1.12,2.35,240))
  rings.rotation.x = -Math.PI/2
  axis.add(mesh, rings)
  root.add(halo)
  const sun = new Vector3(-.84,.58,.055).normalize()
  const localSun = new Vector3()
  let serial = 0
  let ready = false
  let textures = {}
  let uniforms
  const disposeTextures = group => Object.values(group).forEach(t => t.dispose())
  function resize() {
    const dimension = Math.min(2200, Math.ceil(canvas.clientWidth * Math.min(2, Math.max(1.25, window.devicePixelRatio))))
    if (dimension && dimension !== canvas.width) renderer.setSize(dimension, dimension, false)
  }
  function render(yaw, pitch, seconds) {
    if (!ready) return
    axis.rotation.order = 'ZXY'
    axis.rotation.x = pitch
    mesh.rotation.y = yaw
    uniforms.time.value = seconds
    if (rings.visible) {
      rings.updateWorldMatrix(true, false)
      localSun.copy(sun).transformDirection(rings.matrixWorld.clone().invert())
    }
    renderer.render(scene, camera)
  }
  async function select(next) {
    const id = ++serial
    const loaded = await loadTextures(next)
    if (id !== serial) return disposeTextures(loaded)
    disposeTextures(textures)
    textures = loaded
    const index = next
    const planet = planets[index]
    const color = parseInt(planet.tint.slice(1), 16)
    const tint = new Vector3(color>>16, (color>>8)&255, color&255).multiplyScalar(1/255)
    uniforms = { sun: { value: sun }, time: { value: 0 }, tint: { value: tint }, localSun: { value: localSun } }
    for (const [key,map] of Object.entries(textures)) uniforms[key] = { value: map }
    const defines = index === earthIndex ? { EARTH: 1 } : {}
    function material(obj, fragmentShader, options) {
      obj.material.dispose()
      obj.material = new ShaderMaterial({ uniforms, defines, vertexShader, fragmentShader, ...options })
    }
    material(mesh, surfaceShader)
    material(halo, haloShader, { transparent:true, depthWrite:false })
    rings.visible = index === saturnIndex
    if (rings.visible) material(rings, ringShader, { side: DoubleSide, transparent: true, depthWrite:false })
    root.scale.setScalar(rings.visible ? .60 : 1)
    halo.renderOrder = -1
    axis.rotation.z = planet.tilt * radians
    ready = true
    resize()
    return true
  }
  return { render, resize, select }
}
