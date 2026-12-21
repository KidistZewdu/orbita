import {
  BufferGeometry, Color, Float32BufferAttribute, Group, LineBasicMaterial, LineSegments, MathUtils,
  Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Raycaster, Scene, ShaderMaterial, Sphere,
  SphereGeometry, Vector3,
} from 'three'
import { texture,vertexShader,haloShader } from './globe.js'
import { deepSky } from './universe.js'
import { wrapLongitude } from './earthdata.js'
const {damp,clamp}=MathUtils
const rad=Math.PI/180

function vector(lat,lon,r=1) {
  const s=r*Math.cos(lat*rad)
  return new Vector3(s*Math.sin(lon*rad),r*Math.sin(lat*rad),s*Math.cos(lon*rad))
}

function boundaries(lines) {
  const vertices=[]
  for (const {points} of lines) {
    let prev
    for (const [x,y] of points) {
      const pos=vector(y,x,1.0005)
      if(prev) {
        // Subdivide long straight borders so their chords stay above the globe.
        const count=Math.ceil(prev.distanceTo(pos)/.033)
        let a=prev
        for(let j=1;j<=count;j++) {
          const b=j===count?pos:prev.clone().lerp(pos,j/count).setLength(1.0005)
          vertices.push(a.x,a.y,a.z,b.x,b.y,b.z)
          a=b
        }
      }
      prev=pos
    }
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
  return geometry
}

export function createAtlasGlobe(root,universe,onPoint) {
  const scene=new Scene(),camera=new PerspectiveCamera(37,1,.001,4800)
  const globe=new Group()
  const sky=deepSky(scene)
  const earth=new Mesh(new SphereGeometry(1,224,144),new MeshBasicMaterial({color:0x133c72}))
  earth.rotation.y=-Math.PI/2
  globe.add(earth)
  const uniforms={sun:{value:new Vector3(-.5,.52,.74).normalize()},tint:{value:new Color(0xc6eaff)}}
  const rim=new Mesh(new PlaneGeometry(3,3),new ShaderMaterial({
    uniforms,vertexShader,fragmentShader:haloShader,transparent:true,depthWrite:false,defines:{EARTH:1}
  }))
  scene.add(globe,rim)
  Promise.all(['day.jpg','water.png','night.jpg','clouds.jpg','normal.jpg'].map(file=>texture('earth/'+file))).then(maps=>{
    const [day,water,night,clouds,relief]=maps.map(value=>({value}))
    earth.material.dispose()
    earth.material=new ShaderMaterial({
      vertexShader,uniforms:{...uniforms,day,water,night,clouds,relief},
      fragmentShader:`
        uniform sampler2D day,water,night,clouds,relief;
        uniform vec3 sun;
        varying vec2 coord;
        varying vec3 norm,toEye;
        void main(){
          vec3 n=normalize(norm),eye=normalize(toEye);
          float edge=1.-max(0.,dot(n,eye));
          float d=dot(n,sun);
          float sea=texture2D(water,coord).r;
          vec3 land=texture2D(day,coord).rgb;
          vec3 bumps=texture2D(relief,coord).rgb-.5;
          float cloud=texture2D(clouds,coord).r;
          float shine=pow(max(dot(n,normalize(sun+eye)),0.),30.);
          vec3 blue=land*vec3(.25,.5,.98)+vec3(.003,.068,.142)+shine*vec3(.16,.29,.40);
          vec3 albedo=mix(land*(.98+clamp(dot(bumps.xy,vec2(2.,-2.)),-.27,.28)),blue,sea);
          vec3 light=mix(albedo,vec3(.95,.98,1.),cloud*.42)*(.46+.74*sqrt(max(0.,d)));
          vec3 dark=vec3(.015,.035,.092)+max(texture2D(night,coord).rgb-.07,0.)*1.52;
          vec3 col=mix(dark,light,smoothstep(-.24,.09,d));
          col+=vec3(.02,.055,.095)+pow(edge,2.4)*vec3(.025,.2,.44);
          col+=pow(edge,6.)*vec3(.5,.8,1.)*(.23+.95*smoothstep(-.45,.4,d));
          gl_FragColor=vec4(col,1.);
        }`,
    })
  })
  let outlines,highlight,selected,labels=[]
  function addBorders(borders) {
    outlines=borders
    globe.add(new LineSegments(boundaries(borders.lines),new LineBasicMaterial({
      color:0xbcdaec,transparent:true,opacity:.32,depthWrite:false
    })))
    highlight=new LineSegments(new BufferGeometry(),new LineBasicMaterial({color:0xffd89d}))
    globe.add(highlight)
  }
  const area=root.querySelector('.atlas-globe')
  const markerLayer=root.querySelector('.atlas-markers')
  let lat=27,lon=14,zoom=1, targetLat=lat,targetLon=lon,targetZoom=zoom
  let drag,pinch
  const touches=new Map()
  const gap=()=>{
    const [a,b]=touches.values()
    return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
  }
  const pointer=new Raycaster(),sphere=new Sphere(new Vector3(),1)
  function point(x,y) {
    const box=root.getBoundingClientRect()
    pointer.setFromCamera({x:2*(x-box.left)/box.width-1,y:1-2*(y-box.top)/box.height},camera)
    const p=pointer.ray.intersectSphere(sphere,new Vector3())
    if(!p)return
    globe.worldToLocal(p)
    onPoint({kind:'pin',name:'Pinned location',lat:Math.asin(clamp(p.y,-1,1))/rad,lon:Math.atan2(p.x,p.z)/rad})
  }
  function focus(place,amount) {
    targetLat=place.lat
    targetLon=place.lon
    targetZoom=place.kind==='pin'?Math.max(amount,targetZoom):amount
  }
  function magnify(factor) { targetZoom=clamp(targetZoom*factor,.74,32) }
  function reset() { targetLat=27; targetLon=14; targetZoom=1 }
  function select(place,pins) {
    selected=place
    if(highlight) {
      highlight.geometry.dispose()
      const code=place.kind==='continent'?'':place.code
      highlight.geometry=boundaries(outlines.lines.filter(line=>line.code===code))
    }
    markerLayer.replaceChildren()
    labels=[place,...pins.filter(item=>item!==place)].slice(0,55).map((item,i)=>{
      const node=document.createElement('button')
      node.className='atlas-pin'+(i===0?' chosen':'')
      const caption=document.createElement('span')
      caption.textContent=item.name
      node.append(caption)
      node.onclick=()=>onPoint(item)
      markerLayer.append(node)
      return {node,pos:vector(item.lat,item.lon),width:Math.min(155,item.name.length*7+(i?24:45))}
    })
  }
  area.onpointerdown=e=>{
    if(e.button!==0)return
    area.setPointerCapture(e.pointerId)
    touches.set(e.pointerId,e)
    if(touches.size>=2) {
      drag=null
      pinch=gap()
      return
    }
    drag={x:e.clientX,y:e.clientY,lat,lon,id:e.pointerId}
    targetLat=lat;targetLon=lon
  }
  area.onpointermove=e=>{
    if(!touches.has(e.pointerId))return
    touches.set(e.pointerId,e)
    if(touches.size>=2) {
      const next=gap()
      magnify(next/pinch)
      pinch=next
      return
    }
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(Math.hypot(dx,dy)>5)drag.moved=true
    const speed=163/Math.min(root.clientHeight,root.clientWidth)/zoom
    targetLon=drag.lon-dx*speed
    targetLat=clamp(drag.lat+dy*speed,-90,90)
  }
  area.onpointerup=e=>{
    touches.delete(e.pointerId)
    if(drag?.id===e.pointerId&&!drag.moved)point(e.clientX,e.clientY)
    drag=null
  }
  area.onpointercancel=e=>{touches.delete(e.pointerId);drag=null}
  area.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0014))}
  const p=new Vector3(),zero=new Vector3()
  function draw(dt,reduced,approach=0) {
    const w=root.clientWidth,h=root.clientHeight
    if(!w||!h)return
    const small=h>565 && (w<=760 || (w<=h && w<=920))
    const cx=w*(small ? .5 : h<=565 ? .71 : .674),cy=h*(small ? .30 : .485)
    const base=small?Math.min(w*.402,h*.177):Math.min(w*.273,h*.359)
    const amount=reduced?1:1-Math.exp(-dt*(drag?24:6.5))
    if (approach && selected) {
      targetLat=selected.lat
      targetLon=selected.lon
    }
    lon+=wrapLongitude(targetLon-lon)*amount
    lat+=(targetLat-lat)*amount
    zoom=damp(zoom,targetZoom,reduced?1e6:6,Math.max(dt,.001))
    const r=base*zoom*(1+approach**3*6)
    const focal=.5*h/Math.tan(camera.fov*rad*.5)
    const distance=Math.sqrt(1+(focal/r)**2)
    const xOffset=(w*.5-cx)*(1-approach),yOffset=(h*.5-cy)*(1-approach)
    camera.position.z=distance
    camera.setViewOffset(w,h,xOffset,yOffset,w,h)
    globe.rotation.set(lat*rad,-lon*rad,0,'XYZ')
    rim.scale.setScalar(distance/Math.sqrt(distance**2-1))
    rim.visible=zoom<1.75&&!approach
    sky(camera,zero,dt,0,true)
    universe.drawScene(scene,camera,null,0,true,true)
    const taken=[]
    for (let i=0;i<labels.length;i++) {
      const {node,pos,width}=labels[i]
      p.copy(pos).applyQuaternion(globe.quaternion)
      let visible=p.z>1/distance+.0002
      p.project(camera)
      const x=(p.x+1)*w/2,y=(1-p.y)*h/2
      const right=w-(small?56:Math.max(76,w*.08))
      const left=small ? 10 : w*(h<=565 ? .43 : w<=1090 ? .37 : .34)
      const flip=x+width>right
      if(x<left||x>right||y<60||y>(small?h*.499:h*.86)||i&&flip&&x-width<left)visible=false
      if (i && (taken.length>(small?3:8) || taken.some(t=>Math.abs(x-t.x)<(t.width+width)*.52&&Math.abs(y-t.y)<38)))visible=false
      if(visible) {
        taken.push({x,y,width})
        node.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)'
        node.classList.toggle('flip-label',flip)
      }
      node.hidden=!visible
    }
  }
  return {draw,focus,magnify,reset,select,addBorders}
}
