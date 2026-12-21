import {
  BufferGeometry, Color, Float32BufferAttribute, Group, Int8BufferAttribute,
  Mesh, MeshBasicMaterial, MeshLambertMaterial, ShapeUtils, Uint8BufferAttribute, Vector2,
} from 'three'

// Stone, stucco, brick, curtain wall glass and zinc. Use linear RGB in the
// vertex buffer so the facades share the lighting and mist of the terrain.
const stone = [0xe1cfb8,0xe6dbc9,0xf0dec1,0xd8b89e,0xd4c7ba,0xc8c1b8,0xd6cbc1,0xd8b69b,0xc68870,0xcfa590]
const steel = [0x83a4b8,0xbcc8c9,0x94a6b2,0x8197a1,0xbab8ac]
const roofs = [0x89919a,0x909ca5,0x6e7986,0xa2a6a9,0x9f9b94,0x667484,0xa19285,0xb7b1a5,0x808081,0xc78361,0xb26b52]
const concrete = [0xa7a7a3,0xbdbbb7,0xc4c3be,0x93999b,0xa6988b]
const bits = new Color(0xb1b5b7)
for (const palette of [stone, steel, roofs, concrete]) {
  for(let i=0;i<palette.length;i++) palette[i]=new Color(palette[i])
}
const choose = (palette,n) => palette[Math.floor(n*palette.length)]
const clamp = (v,min,max) => Math.max(min,Math.min(max,v))

function material() {
  const mat=new MeshLambertMaterial({vertexColors:true})
  mat.onBeforeCompile=shader=>{
    // uv measures facade bays and floors, or roof coordinates along the long
    // axis in meters. The second pair stores a surface type and a stable seed.
    shader.vertexShader='attribute vec2 detail;\nvarying vec4 block;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nblock=vec4(uv,detail);')
    shader.fragmentShader='varying vec4 block;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>', /* glsl */`
      #include <color_fragment>
      vec2 uvCity=block.xy;
      float kind=block.z;
      float key=block.w;
      vec2 px=max(fwidth(uvCity),vec2(.001));
      vec2 cell=fract(uvCity)-.5;
      vec3 paint=diffuseColor.rgb;
      if(kind<.6) {
        // Resolve individual window frames up close, blending to their
        // average value before they are smaller than a screen pixel.
        bool tower=kind>.25;
        vec2 pane=tower?vec2(.425,.366):vec2(.185+.105*key,.268+.068*key);
        vec2 frame=abs(cell)-pane;
        vec2 glass=1.-smoothstep(-px*.56,px*.56,frame);
        float lod=1.-smoothstep(.27,.86,max(px.x,px.y));
        float mask=mix(4.*pane.x*pane.y,glass.x*glass.y,lod);
        vec2 id=floor(uvCity);
        float room=fract(52.982*fract(dot(id,vec2(.06711,.00584))+key));
        float blind=smoothstep(.89,.96,room)*lod;
        float sky=clamp(normalize(vViewPosition).y,0.,1.);
        vec3 tint=mix(vec3(.035,.067,.095),vec3(.29,.433,.537),sky*.57+key*.22);
        tint*=1.+(room-.5)*.83*lod;
        tint*=1.-.4*(1.-smoothstep(-pane.y,-pane.y+.18,cell.y))*lod;
        tint=mix(tint,paint*.72,blind);
        tint+=vec3(.74,.48,.21)*step(.98,room)*lod*.56;
        float close=1.-smoothstep(.04,.17,max(px.x,px.y));
        vec2 bars=1.-smoothstep(vec2(.006),vec2(.018)+px*.65,abs(cell-vec2(0.,-.134)));
        tint=mix(tint,paint*.81,max(bars.x,bars.y)*close*.83);
        float band=1.-smoothstep(.004,.047+px.y*.5,abs(cell.y-.373));
        paint*=1.-.23*band*lod;
        float sill=1.-smoothstep(.016,.038+px.y*.5,abs(cell.y-pane.y-.023));
        paint+=vec3(.17)*sill*close*(1.-smoothstep(.0,.06,frame.x));
        paint=mix(paint,tint,mask);
        float lip=1.-smoothstep(.06-px.y*.5,.07+px.y*.5,uvCity.y);
        paint=mix(paint,vec3(.56,.54,.50),lip*.74*lod);
      } else if(kind>.84) {
        // Folded metal roof panels, skylights and service grilles.
        float lod=1.-smoothstep(.52,2.9,max(px.x,px.y));
        vec2 joint=abs(fract(uvCity*vec2(.8,.2))-.5);
        float seam=smoothstep(.43,.5,max(joint.x,joint.y));
        paint*=1.-seam*.19*lod;
        vec2 grid=uvCity*vec2(.105,.12)+key;
        float stain=fract(52.982*fract(dot(floor(grid),vec2(.06711,.00584))+key));
        vec2 offset=fract(grid)-.5+vec2(stain-.5,key-.5)*.34;
        vec2 edge=abs(offset)-vec2(.08+.12*stain,.091);
        float lightWell=1.-smoothstep(.002,.031,max(edge.x,edge.y));
        float relief=1.-smoothstep(.016,.063,max(edge.x,edge.y));
        paint*=1.-(.09*stain+.32*relief)*lod;
        vec3 grille=mix(vec3(.072,.096,.12),vec3(.53,.58,.61),step(.72,stain));
        paint=mix(paint,grille,lightWell*lod*smoothstep(.38,.45,stain)*.86);
      }
      diffuseColor.rgb=paint;
    `)
  }
  return mat
}

// OpenFreeMap groups thousands of independent polygons into a single feature
// by height. In tile coordinates outer rings have positive signed area.
function footprints(layer,visit) {
  for(let i=0;i<layer.length;i++){
    const f=layer.feature(i)
    const props=f.properties||{}
    if(f.type!==3 || props.hide_3d===true || props.hide_3d==='true') continue
    const scaleExtent=f.extent||layer.extent||4096
    let polygon
    for(const ring of f.loadGeometry()) {
      const area=ShapeUtils.area(ring)
      if(!area) continue
      if(area>0) {
        if(polygon)visit(polygon,props,scaleExtent)
        polygon=[ring]
      } else if(polygon) polygon.push(ring)
    }
    if(polygon)visit(polygon,props,scaleExtent)
  }
}

// Adjacent tiles overlap by a buffer. Cut it off before extrusion, retaining
// the clipped edges of courtyards and avoiding duplicate slabs at tile seams.
function trim(loop,axis,boundary,side) {
  const result=[]
  let a=loop[loop.length-1]
  for(const b of loop) {
    const first=(a[axis]-boundary)*side
    const second=(b[axis]-boundary)*side
    if(first*second<0) {
      const cut=a.clone().lerp(b,first/(first-second))
      cut[axis]=boundary
      result.push(cut)
    }
    if(second>=0)result.push(b)
    a=b
  }
  return result
}

function project(raw,tile,extent,scale) {
  let loop=[]
  let left=false,right=false,top=false,bottom=false
  for(let i=0;i<raw.length;i++) {
    const p=raw[i],q=raw[(i+1)%raw.length]
    if(p.x===q.x&&p.y===q.y)continue
    if(p.x<0) left=true
    if(p.x>extent)right=true
    if(p.y<0)top=true
    if(p.y>extent)bottom=true
    loop.push(new Vector2(p.x,p.y))
  }
  if(left)loop=trim(loop,'x',0,1)
  if(right)loop=trim(loop,'x',extent,-1)
  if(top)loop=trim(loop,'y',0,1)
  if(bottom)loop=trim(loop,'y',extent,-1)
  for(const p of loop) p.set(p.x*scale+tile.x,p.y*scale+tile.z)
  return loop
}

function excluded(loop,sites) {
  for(const site of sites) {
    let inside=false
    let a=loop[loop.length-1]
    for(const b of loop) {
      const dx=b.x-a.x,dz=b.y-a.y, x=site.x-a.x,z=site.z-a.y
      const t=clamp((dx*x+dz*z)/(dx*dx+dz*dz||1),0,1)
      if((x-dx*t)**2+(z-dz*t)**2<site.radius**2)return true
      if((a.y>site.z)!==(b.y>site.z) && x<dx*z/dz)inside=!inside
      a=b
    }
    if(inside) return true
  }
  return false
}

function batch() {
  return {positions:[],normals:[],colors:[],uv:[],detail:[],indices:[],
    shade:[],opacity:[],shadowIndices:[]}
}

function vertex(buf,x,y,z,nx,ny,nz,c,ao,u,v,kind,key) {
  buf.positions.push(x,y,z)
  buf.normals.push(Math.round(nx*127),Math.round(ny*127),Math.round(nz*127))
  buf.colors.push(Math.round(c.r*255*ao),Math.round(c.g*255*ao),Math.round(c.b*255*ao))
  buf.uv.push(u,v)
  buf.detail.push(kind,key)
}

function shadow(buf,x,y,z,alpha) {
  buf.shade.push(x,y,z)
  buf.opacity.push(255,255,255,alpha)
}

function flush(buf,group,paint,dark){
  if(!buf.indices.length)return
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(buf.positions,3))
  geometry.setAttribute('normal',new Int8BufferAttribute(buf.normals,3,true))
  geometry.setAttribute('color',new Uint8BufferAttribute(buf.colors,3,true))
  geometry.setAttribute('uv',new Float32BufferAttribute(buf.uv,2))
  geometry.setAttribute('detail',new Uint8BufferAttribute(buf.detail,2,true))
  geometry.setIndex(buf.indices)
  const mesh=new Mesh(geometry,paint)
  mesh.name='City blocks'
  group.add(mesh)
  if(!buf.shadowIndices.length)return
  const shade=new BufferGeometry()
  shade.setAttribute('position',new Float32BufferAttribute(buf.shade,3))
  shade.setAttribute('color',new Uint8BufferAttribute(buf.opacity,4,true))
  shade.setIndex(buf.shadowIndices)
  const projected=new Mesh(shade,dark)
  projected.name='Street shadows'
  projected.renderOrder=-1
  group.add(projected)
}

// Convex rectangular footprints get a real hipped roof rather than a painted
// slope. Preserve the source building height at the ridge.
function hip(buf,loop,edge,base,rise,color,key) {
  const [a,b,c,d]=[0,1,2,3].map(i=>loop[(edge+i)%4])
  const left=a.clone().lerp(d,.5),right=b.clone().lerp(c,.5)
  const ridge=Math.min(.45,.44*d.distanceTo(a)/a.distanceTo(b))
  const u=left.clone().lerp(right,ridge),v=right.clone().lerp(left,ridge)
  const panel=(p,q,r,s)=>{
    const x=q.x-p.x,z=q.y-p.y,len=Math.hypot(x,z)
    const dx=x/len,dz=z/len
    const run=(r.y-p.y)*dx-(r.x-p.x)*dz
    const h=Math.hypot(rise,run)
    const nx=dz*rise/h,ny=run/h,nz=-dx*rise/h
    const id=buf.positions.length/3
    vertex(buf,p.x,base,p.y,nx,ny,nz,color,.84,0,0,255,key)
    vertex(buf,q.x,base,q.y,nx,ny,nz,color,.84,len,0,255,key)
    for(const k of s?[r,s]:[r]) {
      vertex(buf,k.x,base+rise,k.y,nx,ny,nz,color,1,(k.x-p.x)*dx+(k.y-p.y)*dz,h,255,key)
    }
    buf.indices.push(id,id+2,id+1)
    if(s)buf.indices.push(id,id+3,id+2)
  }
  panel(a,b,v,u)
  panel(b,c,v)
  panel(c,d,u,v)
  panel(d,a,u)
}

// An elevator core or HVAC housing on the flat roofs of larger buildings.
function mechanical(buf,p,dx,dz,width,y,high,key) {
  const w=width*.23,d=width*.15
  const id=buf.positions.length/3
  const corners=[]
  for(const [i,j] of [[-w,-d],[w,-d],[w,d],[-w,d]]) {
    const x=p.x+dx*i-dz*j,z=p.y+dz*i+dx*j
    vertex(buf,x,y+high,z,0,1,0,bits,1,i,j,192,key)
    corners.push(new Vector2(x,z))
  }
  buf.indices.push(id,id+2,id+1,id,id+3,id+2)
  for(let j=0;j<4;j++) {
    const a=corners[j],b=corners[(j+1)%4],l=a.distanceTo(b)
    const nx=(b.y-a.y)/l,nz=(a.x-b.x)/l
    const i=buf.positions.length/3
    vertex(buf,a.x,y,a.y,nx,0,nz,bits,.48,0,1,192,key)
    vertex(buf,a.x,y+high,a.y,nx,0,nz,bits,.84,0,0,192,key)
    vertex(buf,b.x,y+high,b.y,nx,0,nz,bits,.84,1,0,192,key)
    vertex(buf,b.x,y,b.y,nx,0,nz,bits,.48,1,1,192,key)
    buf.indices.push(i,i+1,i+2,i,i+2,i+3)
  }
}

function extrude(buf,loops,props,ground,x,z,area,distance,height,minimum,seed) {
  let state=seed
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const key=Math.floor(random()*256)
  const outer=loops[0]
  const elevated=minimum>0
  const faces=ShapeUtils.triangulateShape(outer,loops.slice(1))
  if(!faces.length)return false
  let length=0,edge=0
  for(let i=0;i<outer.length;i++) {
    const d=outer[i].distanceTo(outer[(i+1)%outer.length])
    if(d>length) {length=d;edge=i}
  }
  const a=outer[edge],b=outer[(edge+1)%outer.length]
  const dx=(b.x-a.x)/length,dz=(b.y-a.y)/length
  const depth=area/length
  const glass=height>46 || (height>29&&area>540&&random()<.45)
  const facade=choose(glass?steel:stone,random())
  const paint=/^#([0-9a-f]{6}|[0-9a-f]{3})$/i.test(props.colour)
    ? new Color(props.colour).lerp(facade,.21) : facade
  const roof=choose(glass||area>850?concrete:roofs,random())
  const width=glass?1.85+random()*.9:2.8+random()*.9
  const box=outer.length===4 && loops.length===1 && depth>3 &&
    Math.abs(outer[(edge+2)%4].distanceTo(outer[(edge+3)%4])-length)<length*.22 &&
    Math.abs(a.distanceTo(outer[(edge+3)%4])-depth)<depth*.18 &&
    Math.abs(b.distanceTo(outer[(edge+2)%4])-depth)<depth*.18
  const pitched=box&&!elevated&&!glass&&height>=4&&height<=32&&area<620&&distance<1730&&random()<.73
  const rise=pitched?Math.min(depth*.33,height*.32,3.8):0
  const base=ground(x,z)
  const top=base+height
  const eave=top-rise
  const floors=Math.max(1,Math.round((height-minimum-rise)/(glass?3.65:3.24)))
  const shadows=distance<1760 || (height>35&&distance<2250)
  const contact=shadows&&!elevated&&distance<960
  const reach=Math.min(height,minimum+145)
  const stride=contact?3:2
  const cast=buf.shade.length/3
  const roofStart=buf.positions.length/3
  const thick=height-minimum
  const near=distance<1550 || length>32
  // Lay the roof vertices down first so the triangulation indexes remain
  // contiguous across rings. Winding flips in Three's east/down (+X,+Z) plane.
  if(rise)hip(buf,outer,edge,eave,rise,roof,key)
  else {
    for(const ring of loops) for(const p of ring) {
      const u=(p.x-x)*dx+(p.y-z)*dz, v=(p.y-z)*dx-(p.x-x)*dz
      vertex(buf,p.x,top,p.y,0,1,0,roof,1,u,v,255,key)
    }
    for(const [a,b,c] of faces)buf.indices.push(roofStart+a,roofStart+c,roofStart+b)
  }

  for(const ring of loops) {
    const origin=buf.shade.length/3
    let nextFoot=near?ground(ring[0].x,ring[0].y):base
    for(let i=0;i<ring.length;i++) {
      const p=ring[i],q=ring[(i+1)%ring.length]
      const px=p.x,pz=p.y
      const w=p.distanceTo(q)
      const nx=(q.y-pz)/w,nz=(px-q.x)/w
      const foot=nextFoot
      nextFoot=near?ground(q.x,q.y):base
      // Bury the first floor into sloping terrain. True elevated building
      // parts, e.g. skybridges, keep their minimum clearance.
      const bottom=elevated?base+minimum:Math.min(foot,nextFoot,base)-1.8
      const bays=Math.max(1,Math.round(w/width))
      const kind=w<1.7||thick<2.6?192:(glass?115:0)
      const low=(eave-bottom)*floors/(height-minimum-rise)
      const id=buf.positions.length/3
      const ao=elevated ? .75 : .47
      vertex(buf,px,bottom,pz,nx,0,nz,paint,ao,0,low,kind,key)
      vertex(buf,px,eave,pz,nx,0,nz,paint,1,0,0,kind,key)
      vertex(buf,q.x,eave,q.y,nx,0,nz,paint,1,bays,0,kind,key)
      vertex(buf,q.x,bottom,q.y,nx,0,nz,paint,ao,bays,low,kind,key)
      buf.indices.push(id,id+1,id+2,id,id+2,id+3)
      if(!shadows)continue
      const next=origin+((i+1)%ring.length)*stride
      const j=origin+i*stride
      const sx=px+reach*.968,sz=pz+reach*.935
      const bx=px+minimum*.968,bz=pz+minimum*.935
      shadow(buf,bx,(elevated?ground(bx,bz):foot)+.22,bz,72)
      shadow(buf,sx,ground(sx,sz)+.22,sz,51)
      if(nx*.968+nz*.935>0)buf.shadowIndices.push(j,next,next+1,j,next+1,j+1)
      if(contact) {
        const prev=ring[(i+ring.length-1)%ring.length]
        const span=prev.distanceTo(p)
        const ax=px+1.17*(nx+(pz-prev.y)/span),az=pz+1.17*(nz+(prev.x-px)/span)
        shadow(buf,ax,ground(ax,az)+.23,az,0)
        buf.shadowIndices.push(j,next,next+2,j,next+2,j+2)
      }
    }
  }
  if(shadows)for(const [a,b,c] of faces) {
    buf.shadowIndices.push(cast+a*stride+1,cast+c*stride+1,cast+b*stride+1)
  }
  if(box&&!rise&&area>135&&distance<1500&&thick>4&&random()<.77) {
    mechanical(buf,new Vector2(x,z),dx,dz,Math.min(depth,19),top,glass?2.9:1.32,key)
  }
  return true
}

export function addBuildings(group,tiles,ground,exclusions=[]) {
  const paint=material()
  const dark=new MeshBasicMaterial({color:0x152333,transparent:true,vertexColors:true,
    depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
  const blocks=new Group()
  blocks.name='OpenFreeMap buildings'
  // A missing DEM neighbour can leave the outer edge without height data.
  const terrain=(x,z)=>{
    const h=ground(x,z)
    return Number.isFinite(h)?h:0
  }
  let total=0,vertices=0
  const radius=t=>Math.hypot(t.x+t.size*.5,t.z+t.size*.5)
  for(const tile of tiles.slice().sort((a,b)=>radius(a)-radius(b))) {
    const layer=tile.layers?.building
    if(!layer)continue
    const bins=new Map()
    footprints(layer,(raw,props,extent)=>{
      const scale=tile.size/extent
      const outer=project(raw[0],tile,extent,scale)
      if(outer.length<3)return
      let loX=Infinity,hiX=-Infinity,loZ=Infinity,hiZ=-Infinity
      for(const p of outer) {
        loX=Math.min(loX,p.x); hiX=Math.max(hiX,p.x)
        loZ=Math.min(loZ,p.y); hiZ=Math.max(hiZ,p.y)
      }
      const x=(loX+hiX)*.5,z=(loZ+hiZ)*.5,distance=Math.hypot(x,z)
      const area=ShapeUtils.area(outer)
      if(area<6||distance>3450)return
      const seed=Math.imul(Math.round(x*10),73856093)^Math.imul(Math.round(z*10),19349663)
      const minimum=clamp(+props.render_min_height||+props.min_height||0,0,1000)
      const height=clamp(+props.render_height||+props.height||+props['building:levels']*3.1||
        minimum+3.3*(1+(seed>>>0)%(area>220?7:4)),0,1000)
      if(height<=minimum||height<1.35)return
      if(distance>2560&&height<60)return
      if(distance>1950&&height<24&&area<860)return
      if(distance>1450&&height<12&&area<225)return
      if(distance>870&&height<5&&area<70)return
      if(distance>1700&&vertices>420000&&height<52)return
      if(distance>950&&vertices>680000&&height<30)return
      if(excluded(outer,exclusions))return

      const loops=[outer]
      for(let i=1;i<raw.length;i++) {
        const hole=project(raw[i],tile,extent,scale)
        if(hole.length>=3&&ShapeUtils.area(hole)<-.3)loops.push(hole)
      }
      const quadrant=(x>tile.x+tile.size*.5?1:0)+(z>tile.z+tile.size*.5?2:0)
      let buf=bins.get(quadrant)
      if(!buf||buf.positions.length>177000){
        if(buf)flush(buf,blocks,paint,dark)
        buf=batch()
        bins.set(quadrant,buf)
      }
      const start=buf.positions.length
      if(extrude(buf,loops,props,terrain,x,z,area,distance,height,minimum,seed)) {
        total++
        vertices+=(buf.positions.length-start)/3
      }
    })
    for(const buf of bins.values())flush(buf,blocks,paint,dark)
  }
  if(total)group.add(blocks)
  else {paint.dispose();dark.dispose()}
  return total
}
