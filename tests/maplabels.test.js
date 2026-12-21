import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { VectorTile } from '@mapbox/vector-tile'
import Pbf from 'pbf'
import { collectLabels } from '../src/maplabels.js'
import { landmarks } from '../src/landmarks.js'
import { localGrid } from '../src/earthdata.js'

const origin={lat:0,lon:0}
const layer=(...records)=>({length:records.length,feature:i=>records[i]})
const point=(id,properties,x,y)=>({id,properties,type:1,extent:1000,loadGeometry:()=>[[{x,y}]]})
const road=(properties,geometry)=>({properties,type:2,extent:1000,loadGeometry:()=>geometry})

test('anchors follow the road through bends and never interpolate across disconnected sections', () => {
  const tile={size:2000,x:-250,z:-400,layers:{transportation_name:layer(
    road({name:'Market Road',class:'primary'},[
      [{x:0,y:0},{x:100,y:0},{x:100,y:300}],
      [{x:850,y:0},{x:850,y:100}],
    ]),
    road({ref:'A12',class:'trunk'},[[{x:100,y:300},{x:200,y:300}]]),
    road({name:'Empty',class:'minor'},[[{x:1,y:2},{x:1,y:2}]]),
    road({name:'Hidden',class:'path',subclass:'corridor'},[[{x:1,y:2},{x:20,y:2}]]),
  )}}
  const labels=collectLabels([tile],origin)
  const market=labels.filter(l=>l.name==='Market Road')
  assert.equal(labels.length,3)
  assert.equal(market.length,2)
  assert.equal(market[0].x,-50)
  assert.equal(market[0].z,-200)
  assert.equal(market[0].angle,Math.PI/2)
  assert.equal(market[1].x,1450)
  assert.ok(labels.some(l=>l.name==='A12' && l.angle===0))
})

test('tile buffers, local aliases and station platforms collapse without losing separate businesses', () => {
  const a={size:1000,x:-1000,z:-500,layers:{poi:layer(
    point(1,{class:'railway',name:'المحطة','name:en':'Central Station'},999,501),
    point(2,{class:'cafe',name:'مقهى'},950,700),
    point(3,{class:'hospital',name:'診療所',name_en:'  '},100,900),
    point(4,{class:'shop'},920,400),
  )}}
  const b={size:1000,x:0,z:-500,layers:{poi:layer(
    point(1,{class:'railway',name:'المحطة','name:en':'Central Station'},-1,501),
    point(5,{class:'railway',name:'المحطة'},3,502),
    point(6,{class:'cafe',name:'مقهى'},500,700),
  )}}
  const labels=collectLabels([a,b],origin)
  assert.equal(labels.length,4)
  assert.equal(labels.filter(l=>l.name==='مقهى' && l.kind==='food').length,2)
  assert.equal(labels.find(l=>l.kind==='health').name,'診療所')
  const station=labels.find(l=>l.kind==='transit')
  assert.equal(station.name,'Central Station')
  assert.equal(station.x,-1)
  assert.equal(station.z,1)
})

test('modeled landmarks are geographically local even across the date line', () => {
  const nearby={name:'Nearby',lat:.001,lon:-179.999,height:72}
  const labels=collectLabels([],{lat:0,lon:179.999},[...landmarks,nearby])
  assert.equal(labels.length,1)
  assert.equal(labels[0].height,72)
  assert.ok(Math.abs(labels[0].x-222.639)<.001)
  assert.ok(Math.abs(labels[0].z+111.319)<.001)
  assert.deepEqual(collectLabels([],origin,landmarks),[])
})

test('the bundled Paris and Dubai tiles supply roads, districts and named points in multiple scripts', () => {
  const bytes=gunzipSync(readFileSync(new URL('../public/atlas/citytiles.bin',import.meta.url)))
  const end=bytes.indexOf(10)
  const index=JSON.parse(bytes.subarray(0,end).toString())
  function sample(name) {
    const place=landmarks.find(l=>l.name===name)
    const grid=localGrid(place.lat,place.lon)
    const tx=Math.floor(grid.x), ty=Math.floor(grid.y)
    const [start,count]=index[tx+'/'+ty]
    const {layers}=new VectorTile(new Pbf(bytes.subarray(end+1+start,end+1+start+count)))
    const tile={layers,size:grid.width,x:(tx-grid.x)*grid.width,z:(ty-grid.y)*grid.width}
    const labels=collectLabels([tile],place,landmarks)
    assert.ok(labels.length>100 && labels.length<=500)
    assert.ok(labels.every((p,i)=>!i || p.priority<=labels[i-1].priority))
    assert.ok(labels.every(p=>Number.isFinite(p.x+p.z+p.priority)))
    assert.equal(labels[0].name,name)
    assert.equal(labels[0].kind,'landmark')
    assert.equal(labels.filter(p=>p.name===name).length,1)
    return labels
  }
  const paris=sample('Eiffel Tower')
  assert.deepEqual(new Set(paris.map(p=>p.kind)),new Set([
    'landmark','road','area','sight','park','shop','transit','food','other','health',
  ]))
  assert.ok(paris.some(p=>p.kind==='road' && p.name==='Avenue Gustave Eiffel' && Math.hypot(p.x,p.z)<300))
  assert.ok(paris.some(p=>p.kind==='area' && p.name==='Passy'))
  const dubai=sample('Burj Khalifa')
  assert.ok(dubai.some(p=>p.kind==='sight' && p.name==='Dubai Fountain'))
  assert.ok(dubai.some(p=>/\p{Script=Arabic}/u.test(p.name)))
})
