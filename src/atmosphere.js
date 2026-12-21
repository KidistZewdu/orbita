import {
  BackSide, Color, DataTexture, DirectionalLight, FogExp2, HemisphereLight,
  LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, RedFormat,
  RepeatWrapping, ShaderMaterial, SphereGeometry, Vector3,
} from 'three'

// Palettes are in display space, like Three's built-in fog pass.
const climates = [
  {
    sun: [-.53, .305, -.85], light: 0xfff1cb, intensity: 2.52, ambient: 1.72,
    fog: 0xb4dff1, density: .00086, top: 0x1257ae, sky: 0x409be0,
    shade: 0x7896ba, cloud: 0xffffff, glare: 0xffedca, towers: 1.4,
    shore: 0x65efdc, deep: 0x03497a, bank: 0x194b4a, waves: 1,
  },
  {
    sun: [-.485, .205, -.87], light: 0xffdb9f, intensity: 2.47, ambient: 1.6,
    fog: 0xcadae5, density: .00104, top: 0x133c70, sky: 0x5391c4,
    shade: 0x8193ab, cloud: 0xfff6df, glare: 0xffc97e, towers: .9,
    shore: 0x3d9da6, deep: 0x0b3658, bank: 0x24394b, waves: .51,
  },
  {
    sun: [-.435, .132, -.9], light: 0xffbe74, intensity: 3.1, ambient: 1.44,
    fog: 0xf6b890, density: .00088, top: 0x302e68, sky: 0x786793,
    shade: 0x926579, cloud: 0xffc494, glare: 0xff992e, towers: .58,
    shore: 0x4ba299, deep: 0x134458, bank: 0x603a3c, waves: .78,
  },
]

function texture(data, width, height, format) {
  const map = new DataTexture(data, width, height, format)
  map.wrapS = map.wrapT = RepeatWrapping
  map.generateMipmaps = true
  map.magFilter = LinearFilter
  map.minFilter = LinearMipmapLinearFilter
  map.needsUpdate = true
  return map
}

// A periodic field for cloud turbulence, and its slopes for water normals.
// Calculate it just once, so the full-screen passes need no noise loops.
function weatherMaps() {
  let seed = 2647
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }

  const size = 512, count = size * size
  const field = new Float32Array(count)
  const data = new Uint8Array(count * 4)
  for (let step = 64, weight = .52; step >= 2; step /= 2, weight *= .58) {
    const n = size / step
    const grid = Float32Array.from({ length: n * n }, () => random() - .5)
    for (let y = 0; y < size; y++) {
      const row = Math.floor(y / step), a = row * n, b = ((row + 1) % n) * n
      let v = (y % step) / step
      v *= v * (3 - 2 * v)
      for (let x = 0; x < size; x++) {
        const i = Math.floor(x / step), j = (i + 1) % n
        let u = (x % step) / step
        u *= u * (3 - 2 * u)
        field[y * size + x] += weight * (
          (1-v) * ((1-u) * grid[a+i] + u * grid[a+j]) +
          v * ((1-u) * grid[b+i] + u * grid[b+j])
        )
      }
    }
  }
  const byte = v => Math.max(0, Math.min(255, Math.round(v * 255)))
  for (let i = 0; i < count; i++) {
    const x = i % size, y = i - x
    data[4*i] = byte(.5 + field[i])
    data[4*i + 1] = byte(.5 + field[(i + 76928) % count])
    data[4*i + 2] = byte(.5 + (field[y + ((x+1)%size)] - field[y + ((x+size-1)%size)]) * 6)
    data[4*i + 3] = byte(.5 + (field[(i+size)%count] - field[(i+count-size)%count]) * 6)
  }

  // Project overlapping puffs into a seamless, cylindrical depth field.
  // The shader perturbs it with the field above and samples toward the sun
  // for a soft self-shadow. No repeated ray marching through a cloud volume.
  const w = 2048, h = 256, puffs = new Uint8Array(w * h)
  function puff(cx, cy, radius) {
    // Broad, feathered shoulders keep the outer mist below the dense core.
    const rx = radius * 1.53, ry = radius * 1.24
    for (let y = Math.max(0, Math.floor(cy-ry)); y < cy+ry && y < h; y++) {
      const dy = (y-cy) / ry
      for (let x = Math.floor(cx-rx); x < cx+rx; x++) {
        const dx = (x-cx) / rx
        const index = y*w + ((x+w) % w)
        const depth = Math.max(0, 1 - dx*dx - dy*dy)
        puffs[index] = Math.max(puffs[index], byte(depth * depth * (.45 + radius * .015)))
      }
    }
  }
  for (let i = 0; i < 26; i++) {
    const center = (i + random() * .55) * w / 26
    const tower = random() ** 2 * 73 + 25
    for (let j = 0; j < 14; j++) {
      const offset = (random() - .5) * 86
      const high = tower * (1 - Math.abs(offset)/63) * (.58 + random() * .42)
      const width = 10 + random() * 16
      for (let k = 0; k <= 5; k++) {
        puff(center + offset + random() * 11, 12 + high*k/5, width * (.6 + .4*random()))
      }
    }
  }
  return { noise: texture(data, size, size), clouds: texture(puffs, w, h, RedFormat) }
}

let maps
const shared = /* glsl */`
  uniform sampler2D turbulence;
  uniform vec3 sun, haze, skyColor, glare;
  uniform float time;

  vec3 gradient(float y) {
    return mix(haze, skyColor, 1. - exp(-6. * max(0., y)));
  }
`

const skyFragment = /* glsl */`
  ${shared}
  varying vec3 ray;
  uniform sampler2D billows;
  uniform vec3 topColor, cloudLight, cloudShade;
  uniform float towers;

  void main() {
    vec3 dir = normalize(ray);
    float y = max(0., dir.y);
    float angle = length(dir-sun);
    float aureole = exp(-angle * 3.4);
    vec3 color = mix(gradient(y), topColor, smoothstep(.23, 1., y));
    color += glare * aureole * .45;

    // High cirrus moves slowly above the denser cumulus.
    vec2 plane = dir.xz / (y + .115) + cameraPosition.xz / 11000.;
    vec2 streaks = plane * vec2(.08, .23) + time * .00095;
    vec2 wind = texture2D(turbulence, streaks * .53).rg - .5;
    float ice = texture2D(turbulence, streaks + wind*.09).g;
    ice += texture2D(turbulence, streaks*4.2).r * .27;
    color = mix(color, cloudLight, smoothstep(.64, 1.05, ice) * smoothstep(.05,.38,y) * .38);

    float alpha = 0.;
    if (y < .6 * towers) {
      vec3 atClouds = normalize(dir + cameraPosition / 8000.);
      float u = atan(atClouds.x, -atClouds.z) / 6.2831853;
      float v = atClouds.y / towers;
      vec2 uv = vec2(u + time * .00035, v/6.2831853);
      // Periodic horizontal coordinates prevent a visible seam when looking aft.
      vec2 warp = texture2D(turbulence, uv * 6.).rg - .5;
      vec2 detail = texture2D(turbulence, uv * 32. + time*.0015).rg - .5;
      uv += warp*.019 + detail*.005;
      vec2 mapUV = vec2(uv.x, clamp(uv.y*8., .003, .9));
      float cloud = texture2D(billows, mapUV).r;
      float mist = texture2D(billows, mapUV, 2.5).r;
      float side = dir.x*sun.z - dir.z*sun.x;
      vec2 offset = vec2(side * .005, .033);
      float shadow = texture2D(billows, mapUV + offset, 1.6).r;
      float light = clamp(.51 + cloud*.42 - shadow*.78 + detail.x*.36 + warp.y*.3 + v*.79, 0., 1.);
      vec3 vapor = mix(cloudShade, cloudLight, light);
      vapor += glare * (.08 + .33*aureole) * (1.-shadow) * (.66 - cloud*.36);
      float density = mix(cloud, mist, .36) * (1. + detail.y*.96 + warp.x*.62);
      alpha = (1. - exp(-4.9 * max(0.,density))) * .92;
      alpha *= smoothstep(.003,.082,y/towers) * (1.-smoothstep(.32,.53,y/towers));
      color = mix(color, vapor, alpha);
    }
    float glow = (1.-alpha*.8) * (exp(-angle * 14.) * .86 + exp(-angle * 58.) * 1.2);
    color += glare * glow;
    color = mix(color, vec3(1., .995, .93), (1.-alpha*.83)*(1.-smoothstep(.017,.019,angle)));
    gl_FragColor = vec4(color, 1.);
  }
`

const waterVertex = /* glsl */`
  uniform sampler2D terrain;
  uniform float span;
  varying vec3 point;
  varying float ridge;
  void main() {
    // Concentrate vertices near the pilot and estimate the local horizon of
    // the terrain along the water's mirror direction, once per vertex.
    vec2 d = position.xy * 2.;
    vec2 offset = d * (280. + d*d * 6400.);
    point = vec3(cameraPosition.x + offset.x, 0., cameraPosition.z - offset.y);
    vec2 dir = normalize(point.xz - cameraPosition.xz + vec2(.001));
    ridge = 0.;
    #ifdef HAS_TERRAIN
      float range = 16.;
      for (int i = 0; i < 9; i++) {
        vec2 uv = (point.xz + dir*range) / span + .5;
        float height = texture2D(terrain, uv).r;
        ridge = max(ridge, height/range);
        range *= 1.74;
      }
    #endif
    ridge = min(1.7, ridge);
    gl_Position = projectionMatrix * viewMatrix * vec4(point, 1.);
  }
`

const waterFragment = /* glsl */`
  ${shared}
  uniform sampler2D terrain;
  uniform vec3 shallowColor, deepColor, bankColor;
  uniform float span, waves, density;
  varying vec3 point;
  varying float ridge;

  // Float textures may use nearest filtering. Interpolate the four samples
  // explicitly so the tide does not reveal the terrain's square grid.
  float depthAt(vec2 pos) {
    #ifdef HAS_TERRAIN
      ivec2 size = textureSize(terrain, 0);
      vec2 pixel = clamp((pos/span + .5) * (vec2(size)-1.), vec2(0.), vec2(size)-1.01);
      ivec2 a = ivec2(pixel);
      vec2 f = fract(pixel);
      return -mix(
        mix(texelFetch(terrain, a, 0).r, texelFetch(terrain, a+ivec2(1,0), 0).r, f.x),
        mix(texelFetch(terrain, a+ivec2(0,1), 0).r, texelFetch(terrain, a+ivec2(1,1), 0).r, f.x), f.y);
    #else
      return 40.;
    #endif
  }

  void main() {
    vec3 delta = point - cameraPosition;
    float distanceToEye = length(delta);
    vec3 view = delta / distanceToEye;
    vec2 p = point.xz;
    vec2 flow = vec2(.004, -.009) * time;
    vec4 swell = texture2D(turbulence, p*.003 + flow*.2);
    vec4 wave = texture2D(turbulence, p * vec2(.017,.029) - flow);
    vec4 crest = texture2D(turbulence, p.yx * vec2(.128,.061) + flow*3.);
    vec2 slope = (swell.ba-.5)*.105 + (wave.ba-.5)*.245 + (crest.ab-.5)*.195;
    slope *= waves;
    vec3 normal = normalize(vec3(slope.x, 1., slope.y));
    vec3 mirror = reflect(view, normal);
    float grazing = clamp(dot(normal,-view), 0., 1.);
    float fresnel = .065 + .78 * pow(1.-grazing, 4.);
    float depth = max(.0,depthAt(p));
    float reef = smoothstep(0., 1., swell.g*.72 + wave.r*.28);
    float absorption = exp(-depth*.044) * (.67 + .51*reef);
    vec3 water = mix(deepColor, shallowColor, absorption);
    water *= .77 + swell.r*.26 + wave.g*.2;
    float shore = smoothstep(-.088, .11, ridge + slope.y - mirror.y);
    vec3 reflection = mix(gradient(abs(mirror.y)), bankColor, shore*.95);
    vec3 color = mix(water, reflection, fresnel);
    float sparkle = max(0., dot(mirror,sun));
    float glint = .45*pow(sparkle, 72.) + 2.8*pow(sparkle, 1550.);
    color += glare * glint * (1.-shore) * (.32+fresnel);

    // Broken lines of foam recede in the shallows.
    float tide = depth + wave.r * 1.55 + crest.g * .73;
    float surge = .5 + .5*sin(tide*2.25 - time*1.62);
    float foam = (1.-smoothstep(.28, 1.66,depth))*.72;
    foam += (1.-smoothstep(1.,6.,depth)) * smoothstep(.86,1.,surge) * wave.g;
    color = mix(color, vec3(.94,.99,1.), clamp(foam*waves,0.,.94));
    float fog = density * distanceToEye;
    gl_FragColor = vec4(mix(haze, color, exp(-fog*fog)), 1.);
  }
`

export function createAtmosphere(scene, region, { heightMap, span = 4600 } = {}) {
  const c = climates[region] ?? climates[0]
  const sun = new Vector3(...c.sun).normalize()
  const key = new DirectionalLight(c.light, c.intensity)
  key.position.copy(sun).multiplyScalar(900)
  const ambient = new HemisphereLight(0xd6ecff, region === 2 ? 0xdc9a7a : 0x9cabb7, c.ambient)
  scene.add(ambient, key)
  scene.fog = new FogExp2(c.fog, c.density)
  maps ??= weatherMaps()
  const rgb = hex => ({ value: new Color(hex).convertLinearToSRGB() })
  const uniforms = {
    time: { value: 0 }, sun: { value: sun }, turbulence: { value: maps.noise },
    haze: rgb(c.fog), skyColor: rgb(c.sky), glare: rgb(c.glare),
  }
  const sky = new Mesh(new SphereGeometry(1, 32, 16), new ShaderMaterial({
    uniforms: {
      ...uniforms, billows: { value: maps.clouds }, towers: { value: c.towers },
      cloudLight: rgb(c.cloud), cloudShade: rgb(c.shade), topColor: rgb(c.top),
    },
    vertexShader: `
      varying vec3 ray;
      void main() {
        ray = position;
        vec3 dir = mat3(viewMatrix) * position;
        gl_Position = (projectionMatrix * vec4(dir, 1.)).xyww;
      }
    `,
    fragmentShader: skyFragment, side: BackSide, depthWrite: false,
  }))
  sky.frustumCulled = false
  // Draw the sky last among opaque objects to shade only uncovered pixels.
  sky.renderOrder = 1000
  const sea = new Mesh(new PlaneGeometry(1, 1, 128, 128), new ShaderMaterial({
    uniforms: {
      ...uniforms, terrain: { value: heightMap ?? null }, span: { value: span },
      shallowColor: rgb(c.shore), deepColor: rgb(c.deep), bankColor: rgb(c.bank),
      density: { value: c.density }, waves: { value: c.waves },
    },
    defines: heightMap ? { HAS_TERRAIN: 1 } : {},
    vertexShader: waterVertex, fragmentShader: waterFragment,
  }))
  sea.frustumCulled = false
  sea.renderOrder = 900
  // Fly through two wind-swept decks of broken cloud on the way down.
  // The nearer deck dissolves as the camera passes through its altitude.
  const decks=[365,510].map((altitude,index)=>{
    const deck=new Mesh(new PlaneGeometry(5600,5600),new ShaderMaterial({
      transparent:true, depthWrite:false,
      uniforms:{...uniforms, tint:rgb(c.cloud)},
      vertexShader:`
        varying vec3 world;
        void main(){
          world=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
        }`,
      fragmentShader:`
        varying vec3 world;
        uniform sampler2D turbulence;
        uniform float time;
        uniform vec3 tint, haze;
        void main(){
          vec2 uv=world.xz*.00069+vec2(.0012*time,world.y*.0056);
          float fog=texture2D(turbulence,uv).r*.62+texture2D(turbulence,uv*2.9).g*.25
            +texture2D(turbulence,uv*8.).r*.13;
          float d=cameraPosition.y-world.y;
          float opacity=smoothstep(.28,.69,fog)*smoothstep(0.,75.,d);
          gl_FragColor=vec4(mix(haze,tint,smoothstep(.29,.56,fog)),.89*opacity);
        }`,
    }))
    deck.rotation.x=-Math.PI/2
    deck.position.y=altitude
    deck.renderOrder=index
    scene.add(deck)
    return deck
  })
  scene.add(sky, sea)

  return {
    update(camera, seconds, reduced) {
      for (const deck of decks) deck.visible=camera.position.y>deck.position.y
      uniforms.time.value = reduced ? 0 : seconds
    },
  }
}
