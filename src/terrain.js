import {
  BufferAttribute, Color, DataTexture, FloatType, MathUtils, Mesh, NearestFilter, PlaneGeometry,
  RedFormat, RepeatWrapping, Scene, ShaderMaterial, Vector3,
} from 'three'
import { SimplexNoise } from 'three/addons/math/SimplexNoise.js'
import { createAtmosphere } from './atmosphere.js'
import { addScenery } from './scenery.js'

export const regions = ['Pacific Islands', 'Alpine Valley', 'Red Canyon']
const span=4600, n=512, step=span/n
const {clamp, smoothstep, lerp} = MathUtils

function relief(region) {
  let seed=3517 + region*839
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const gen=new SimplexNoise({random})
  const noise=(x,z,period)=>gen.noise(x/period+7,z/period-9)
  const islands = [
    [-151,-43,117,99,97], [157,-104,107,157,124], [63,66,36,26,11],
    [-15,-546,296,245,244], [-442,-308,200,172,175], [474,-405,179,220,123],
    [-346,190,186,165,101], [313,282,224,177,161], [-58,595,330,204,135],
  ]
  for (let i=0;i<52;i++) {
    const t=random()*Math.PI*2, dist=800+1150*random()
    islands.push([dist*Math.cos(t),dist*Math.sin(t),100+random()*255,130+random()*210,80+random()*200])
  }
  return function height(x,z) {
    const broad=noise(x,z,330), mid=noise(x,z,123), rock=noise(x,z,46)
    const fine=noise(x,z,24), crags=noise(x,z,72)
    if (region===0) {
      const u=x+27*broad+7*rock, w=z+21*mid+8*fine
      let h=-45
      for (const [cx,cz,rx,rz,peak] of islands) {
        const dx=(u-cx)/rx
        if (Math.abs(dx)>1.9) continue
        const dz=(w-cz)/rz
        const r=Math.sqrt(dx*dx+dz*dz)
        if (r>1.9) continue
        const land=Math.max(0,1-r)
        const ground = r>1 ? (1-r)*42 : peak*(.14*land+.86*Math.pow(land,1.35))
        h=Math.max(h,ground)
      }
      return h+(mid*4+crags*2+fine)+(13*crags-10*Math.abs(rock)+5*fine)*smoothstep(h,3,38)
    }
    if (region===1) {
      const axis = Math.sin(z*.006)*61+Math.sin(z*.002)*124
      const wall = Math.abs(x-axis)-85+mid*24
      const ridge = 1-Math.abs(noise(x,z,403))
      const cirque = smoothstep(-z,420,1020)
      const strength = Math.max(.81*cirque,smoothstep(wall,0,550))
      const high = 120+ridge*150+84*broad+40*mid+24*crags+10*rock+5*fine+cirque*60
      return -18 + (wall+45)*.38*(1-smoothstep(wall,20,145)) + high*strength + crags*4
    }
    // Scalloped sides, harder cap rock and successive sedimentary benches.
    const bend = Math.sin(z*.0085)*52 + Math.sin(z*.003)*103
    const bank = Math.abs(x-bend)-40+mid*14+rock*3
    const plateau = bank+19*broad+3*fine
    let h=-12+Math.min(48,Math.max(0,(bank+22)*.54))
    h+=smoothstep(plateau,74,105)*32+smoothstep(plateau,114,124)*37
    h+=smoothstep(plateau,146,153)*32
    const buttes = smoothstep(plateau,95,210)*smoothstep(mid+1.1*broad,-.15,.04)
    return h+(97+5*rock)*buttes+(11*broad+6*crags+3*fine)*smoothstep(bank,-6,63)
  }
}

// Geometry, ship clearance, trees and shallow water share this height field.
function buildTerrain(region) {
  const geometry = new PlaneGeometry(span,span,n,n)
  geometry.rotateX(-Math.PI/2)
  const height = relief(region)
  const heights = new Float32Array((n+1)**2)
  const stride=n+1
  const positions = geometry.attributes.position
  const sample = (x,z)=>heights[z*stride+x]
  for (let i=0;i<positions.count;i++) {
    heights[i]=height(positions.getX(i),positions.getZ(i))
    positions.setY(i,heights[i])
  }
  function terrainHeight(x,z) {
    const u=clamp((x+span/2)/step,0,n-.001),v=clamp((z+span/2)/step,0,n-.001)
    const i=Math.floor(u), j=Math.floor(v)
    return lerp(lerp(sample(i,j),sample(i+1,j),u-i),lerp(sample(i,j+1),sample(i+1,j+1),u-i),v-j)
  }
  geometry.computeVertexNormals()
  const heightMap=new DataTexture(heights,stride,stride,RedFormat,FloatType)
  heightMap.magFilter=heightMap.minFilter=NearestFilter
  heightMap.needsUpdate=true
  const shadow=new Float32Array(heights.length)
  const sun=new Vector3(...[[-.53,.305,-.85],[-.485,.205,-.87],[-.435,.132,-.90]][region]).normalize()
  for (let z=0;z<=n;z++) for (let x=0;x<=n;x++) {
    const h=sample(x,z)
    let shade=0
    if (h> -2) {
      for (let k=2; k<110; k+=1+k*.12) {
        const i=Math.round(x+k*sun.x),j=Math.round(z+k*sun.z)
        if(i<0||j<0) break
        const block=(sample(i,j)-h)/(k*step)-sun.y
        shade=Math.max(shade,smoothstep(block,-.03,.18))
      }
    }
    shadow[z*stride+x]=shade
  }
  geometry.setAttribute('shade',new BufferAttribute(shadow,1))
  return {geometry,terrainHeight,heightMap,sun}
}

function grainMap() {
  let seed=8447
  const data = new Uint8Array(256*256)
  for (let i=0;i<data.length;i++) data[i]=(seed=seed*16807%2147483647)%256
  const texture=new DataTexture(data,256,256,RedFormat)
  texture.wrapS=texture.wrapT=RepeatWrapping
  texture.needsUpdate=true
  return texture
}

function landMaterial(region,sun,fog) {
  return new ShaderMaterial({
    uniforms:{
      light:{value:sun}, fogColor:{value:new Color().copyLinearToSRGB(fog.color)},
      density:{value:fog.density}, grain:{value:grainMap()},
    },
    defines:{REGION:region},
    vertexShader:`
      attribute float shade;
      varying float occlusion;
      varying vec3 p,n;
      void main(){
        p = position;
        n = normal;
        occlusion = shade;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 p,n;
      varying float occlusion;
      uniform vec3 light, fogColor;
      uniform float density;
      uniform sampler2D grain;

      float noise(vec2 v){
        vec2 i=floor(v), f=fract(v);
        f=f*f*(3.-2.*f);
        vec2 a=(i+.5)/256.;
        vec2 s=vec2(1./256.,0.);
        return mix(mix(texture2D(grain,a).r,texture2D(grain,a+s.xy).r,f.x),
                   mix(texture2D(grain,a+s.yx).r,texture2D(grain,a+s.xx).r,f.x),f.y);
      }

      void main() {
        float d=distance(p,cameraPosition);
        vec2 st = p.xz+vec2(-.67,.53)*p.y;
        vec2 detail = vec2(p.x+p.y,p.z-p.y*.39);
        float tex=noise(st*.098)*.33+noise(detail*.19)*.28+noise(st*.53)*.2+noise(detail*1.83)*.19;
        float rough=tex-.5;
        vec3 N=normalize(n);
        vec3 flatN=normalize(cross(dFdx(p),dFdy(p)));
        N=normalize(mix(N,flatN,.22));
        float h=p.y+rough*4.;
        float slope=1.-N.y;
        vec3 albedo;
        #if REGION==0
          vec3 sand=mix(vec3(.92,.75,.48),vec3(1.,.94,.74),tex);
          vec3 forest=mix(vec3(.032,.208,.122),vec3(.49,.72,.16),smoothstep(.21,.88,tex));
          vec3 cliff=mix(vec3(.19,.19,.13),vec3(.45,.43,.31),tex);
          albedo=mix(sand,mix(forest,cliff,smoothstep(.24,.5,slope-rough*.48)),smoothstep(2.,6.,h));
        #elif REGION==1
          vec3 grass=mix(vec3(.08,.22,.15),vec3(.49,.59,.21),tex);
          vec3 stone=mix(vec3(.15,.17,.21),vec3(.68,.61,.54),tex);
          albedo=mix(grass,stone,smoothstep(.14,.42,slope+rough*.3+h*.001));
          float ice=smoothstep(125.,186.,h+75.*rough-67.*slope);
          albedo=mix(albedo,vec3(.92,.96,1.),ice);
        #else
          float seam=h+3.*sin(p.x*.02)+rough*2.;
          float strata=sin(seam*1.2)*.045+sin(seam*.38)*.05+sin(seam*.11)*.07;
          vec3 rock=mix(vec3(.48,.15,.09),vec3(1.,.65,.39),.5+strata*2.+rough);
          albedo=mix(vec3(.96,.63,.32),rock,smoothstep(.02,.22,slope+.24*rough));
          albedo+=strata*.35;
        #endif
        float lit=max(0.,dot(N,light))*(1.-occlusion*.85);
        float ambient=(.615+.265*N.y-.11*occlusion+.10*N.x);
        vec3 color=albedo*(ambient*vec3(.84,.913,1.05)+lit*vec3(.88,.69,.43));
        color*=1.+rough*.52;
        color+=vec3(.16,.21,.31)*(1.-lit)*(.19+.4*slope);
        float haze=1.-exp(-density*density*d*d);
        gl_FragColor=vec4(mix(color,fogColor,haze),1.);
      }`
  })
}

export function createLandscape(region) {
  const scene = new Scene()
  const {geometry,terrainHeight,heightMap,sun}=buildTerrain(region)
  const atmosphere=createAtmosphere(scene,region,{heightMap,span})
  const land = new Mesh(geometry,landMaterial(region,sun,scene.fog))
  scene.add(land)
  addScenery(scene,region,terrainHeight)
  return {scene, terrainHeight, update:atmosphere.update}
}
