import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { localGrid, mapData, offsetPoint, parseCoordinates, wrapLongitude } from '../src/earthdata.js'

const near = (value, expected) => assert.ok(Math.abs(value-expected) < 1e-6, value+' ≠ '+expected)

test('coordinate pins support decimal signs and hemisphere notation, with valid bounds', () => {
  for (const [text,lat,lon] of [
    ['51.5074, -0.1278',51.5074,-.1278],
    [' 33.86° s; 151.21° E ',-33.86,151.21],
    ['-35 S, -110 W',-35,-110],
    ['40.7N 74W',40.7,-74],
    ['-90 +180',-90,180],
  ]) {
    assert.deepEqual(parseCoordinates(text),{lat,lon,kind:'pin',name:'Pinned location'})
  }
  for (const invalid of ['90.01,0','0,-181','London','12','12 E,34 S','0,0,0']) {
    assert.equal(parseCoordinates(invalid),undefined)
  }
})

test('longitudes wrap across the antimeridian in either direction', () => {
  for (const [lon,wrapped] of [[180,-180],[-180,-180],[541,-179],[-541,179]]) {
    assert.equal(wrapLongitude(lon),wrapped)
  }
  const degree = 111319.4908
  near(offsetPoint({lat:0,lon:179.5},degree,0).lon,-179.5)
  near(offsetPoint({lat:0,lon:-179.5},-degree,0).lon,179.5)
  const south = offsetPoint({lat:45,lon:30},0,degree)
  near(south.lat,44)
  near(south.lon,30)
  near(offsetPoint({lat:90,lon:47},0,1000).lon,47)
  near(offsetPoint({lat:-90,lon:-61},0,-1000).lon,-61)
})

test('zoom 14 Mercator grid matches the equator, local scale and Eiffel Tower tile', () => {
  const origin = localGrid(0,0)
  assert.equal(origin.x,8192)
  assert.equal(origin.y,8192)
  near(origin.width,2445.984905)
  near(localGrid(60,90).width,origin.width/2)
  near(localGrid(60,90).y+localGrid(-60,90).y,16384)
  const paris = localGrid(48.8584,2.2945)
  assert.equal(Math.floor(paris.x),8296)
  assert.equal(Math.floor(paris.y),5636)
})

test('offline map decodes the bundled Eiffel Tower tile and leaves polar regions unmapped', async t => {
  const oldWindow = globalThis.window
  globalThis.window = {orbitaOffline:true}
  t.after(() => {
    if (oldWindow === undefined) delete globalThis.window
    else globalThis.window = oldWindow
  })
  const request = t.mock.method(globalThis,'fetch',async path => {
    assert.equal(path,'./atlas/citytiles.bin')
    return new Response(await readFile(new URL('../public/atlas/citytiles.bin',import.meta.url)))
  })
  const {signal} = new AbortController()
  const polar = await mapData({lat:89,lon:0},signal)
  assert.equal(polar.tiles.length,0)
  assert.equal(request.mock.callCount(),0)
  const {tiles,dem} = await mapData({lat:48.8584,lon:2.2945},signal)
  const central = tiles.find(tile => tile.central)
  assert.ok(central.layers.building.length > 0)
  assert.ok(central.layers.transportation.length > 0)
  assert.equal(dem,null)
  assert.equal(request.mock.callCount(),1)
})

test('Algeria, Ethiopia and Egypt open mapped capital districts offline',async t=>{
  const oldWindow=globalThis.window
  globalThis.window={orbitaOffline:true}
  t.after(()=>{if(oldWindow===undefined)delete globalThis.window
    else globalThis.window=oldWindow})
  const request=t.mock.method(globalThis,'fetch',async path=>{
    assert.equal(path,'./atlas/extra.bin')
    return new Response(await readFile(new URL('../public/atlas/extra.bin',import.meta.url)))
  })
  const {signal}=new AbortController()
  for(const [lat,lon] of [[36.73225,3.08746],[9.02497,38.74689],[30.06263,31.24967]]) {
    const {tiles}=await mapData({lat,lon},signal)
    assert.equal(tiles.length,9)
    const central=tiles.find(t=>t.central)
    assert.ok(central.layers.building.length>0)
    assert.ok(central.layers.transportation_name.length>0)
    assert.ok(central.layers.poi.length>0)
  }
  assert.equal(request.mock.callCount(),1)
})
