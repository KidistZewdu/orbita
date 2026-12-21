import{t as e}from"./three-renderer-CSjrKu1L.js";import{N as t,Nn as n,Z as r,_n as i,an as a,fn as o,ft as s,l as c,lt as l,pn as u,rn as d,yn as f}from"./three-core-CNN8blLM.js";import{t as p}from"./index-C8ODHOqh.js";var m=Object.defineProperty,h=((e,t)=>{let n=Object.setPrototypeOf({},null);for(var r in e)m(n,r,{get:e[r],enumerable:!0});return m(n,Symbol.toStringTag,{value:`Module`}),Object.preventExtensions(n)})({createGlobe:()=>T}),g=`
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
`,_=`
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
`,v=`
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
`,y=`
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
`,b=new f,x=Math.PI/180;async function S(e,t=!0){let n=await b.loadAsync(`./textures/`+e);return n.wrapS=t?d:c,n.anisotropy=2,n}var C={surface:`earth/day.jpg`,clouds:`earth/clouds.jpg`,water:`earth/water.png`,night:`earth/night.jpg`,relief:`earth/normal.jpg`};async function w(e){if(e===2){let e=await Promise.all(Object.entries(C).map(async([e,t])=>[e,await S(t)]));return Object.fromEntries(e)}let t=e===8?`moon`:e===1?`venus_atmosphere`:p[e].name.toLowerCase(),[n,r]=await Promise.all([S(`planets/2k_`+t+`.jpg`),e===5?S(`planets/2k_saturn_ring_alpha.png`,!1):null]);return r?{surface:n,bands:r}:{surface:n}}function T(c){let d=new e({canvas:c,alpha:!0,antialias:!0,powerPreference:`high-performance`}),f=new o,m=new l(-1.5,1.5,1.5,-1.5,.1,15);m.position.z=6;let h=new t;f.add(h);let b=new t;h.add(b);let S=new r(new i(1,144,96)),C=new r(new s(3,3));C.position.z=-1.1;let T=new r(new a(1.12,2.35,240));T.rotation.x=-Math.PI/2,b.add(S,T),h.add(C);let E=new n(-.84,.58,.055).normalize(),D=new n,O=0,k=!1,A={},j,M=e=>Object.values(e).forEach(e=>e.dispose());function N(){let e=Math.min(2200,Math.ceil(c.clientWidth*Math.min(2,Math.max(1.25,window.devicePixelRatio))));e&&e!==c.width&&d.setSize(e,e,!1)}return{render:function(e,t,n){k&&(b.rotation.order=`ZXY`,b.rotation.x=t,S.rotation.y=e,j.time.value=n,T.visible&&(T.updateWorldMatrix(!0,!1),D.copy(E).transformDirection(T.matrixWorld.clone().invert())),d.render(f,m))},resize:N,select:async function(e){let t=++O,r=await w(e);if(t!==O)return M(r);M(A),A=r;let i=e,a=p[i],o=parseInt(a.tint.slice(1),16),s=new n(o>>16,o>>8&255,o&255).multiplyScalar(1/255);j={sun:{value:E},time:{value:0},tint:{value:s},localSun:{value:D}};for(let[e,t]of Object.entries(A))j[e]={value:t};let c=i===2?{EARTH:1}:{};function l(e,t,n){e.material.dispose(),e.material=new u({uniforms:j,defines:c,vertexShader:g,fragmentShader:t,...n})}return l(S,_),l(C,v,{transparent:!0,depthWrite:!1}),T.visible=i===5,T.visible&&l(T,y,{side:2,transparent:!0,depthWrite:!1}),h.scale.setScalar(T.visible?.6:1),C.renderOrder=-1,b.rotation.z=a.tilt*x,k=!0,N(),!0}}}export{_ as a,y as i,v as n,S as o,w as r,g as s,h as t};