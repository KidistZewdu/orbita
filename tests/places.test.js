import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { before, test, mock } from 'node:test'
import { flightTarget, loadPlaces } from '../src/places.js'

let atlas

before(async () => {
  const file = new URL('../public/atlas/places.bin',import.meta.url)
  const bytes = await readFile(file)
  assert.ok(bytes.length < 5_000_000)
  const request = mock.method(globalThis,'fetch',async path => {
    assert.equal(path, './atlas/places.bin')
    return new Response(bytes)
  })
  try {
    const [first, second] = await Promise.all([loadPlaces(),loadPlaces()])
    assert.equal(request.mock.callCount(),1)
    assert.equal(first,second)
    atlas = first
  } finally {
    request.mock.restore()
  }
})

test('offline gazetteer covers every continent, country and territory', () => {
  const {continents,countries,cities} = atlas
  const codes = new Set(continents.map(c => c.code))
  assert.deepEqual(codes, new Set(['AF','AN','AS','EU','NA','OC','SA']))
  const byCode = new Map(countries.map(c => [c.code,c]))
  assert.equal(byCode.size,250)
  assert.equal(countries.length,byCode.size)
  assert.equal(byCode.get('XK').name,'Kosovo')
  assert.equal(byCode.get('TV').capital,'Funafuti')
  assert.equal(byCode.get('AX').name,'Åland Islands')
  assert.equal(byCode.get('VA').capital,'Vatican City')
  assert.ok(cities.length > 100_000)
  const capitals = new Map()
  let previous = Infinity
  for (const city of cities) {
    assert.equal(city.kind,'city')
    assert.equal(city.continent,byCode.get(city.code).continent)
    assert.ok(city.population <= previous && city.population >= 0)
    previous = city.population
    if (city.isCapital) capitals.set(city.code, city.name)
  }
  for (const country of countries) {
    assert.equal(country.kind,'country')
    assert.match(country.code,/^[A-Z]{2}$/)
    if (country.capital) assert.equal(capitals.get(country.code),country.capital,country.name)
  }
  for (const group of [continents,countries,cities]) {
    for (const place of group) {
      assert.ok(place.name && codes.has(place.continent))
      assert.ok(Math.abs(place.lat)<=90 && Math.abs(place.lon)<=180)
    }
  }
})

test('search handles diacritics, local scripts, codes and alternate names', () => {
  for (const [query,name,code] of [
    ['south america','South America','SA'],
    ['U.S.A.','United States','US'],
    ['UK','United Kingdom','GB'],
    ['Turkey','Türkiye','TR'],
    ['cote d ivoire','Côte d’Ivoire','CI'],
    ['sao paulo','São Paulo','BR'],
    ['  LODZ  ','Łódź','PL'],
    ['München','Munich','DE'],
    ['Bombay','Mumbai','IN'],
    ['東京','Tokyo','JP'],
    ['北京','Beijing','CN'],
    ['Москва','Moscow','RU'],
    ['NYC','New York City','US'],
    ['Ngerulmud','Ngerulmud','PW'],
  ]) {
    const [place] = atlas.search(query)
    assert.equal(place?.name,name,query)
    assert.equal(place.code,code)
  }
  const [paris] = atlas.search('Paris')
  assert.ok(Math.abs(paris.lat-48.85)<.05 && Math.abs(paris.lon-2.35)<.05)
})

test('city search uses country and admin qualifiers and respects limits', () => {
  const {search} = atlas
  for (const [query,code,admin] of [
    ['London, UK','GB','England'],
    ['London ON','CA','Ontario'],
    ['Paris, Texas, USA','US','Texas'],
    ['Paris TX','US','Texas'],
    ['Springfield IL','US','Illinois'],
    ['Springfield Missouri','US','Missouri'],
    ['Sydney, NSW','AU','New South Wales'],
    ['New York NY USA','US','New York'],
  ]) {
    const [place] = search(query)
    assert.equal(place?.code,code,query)
    assert.equal(place.admin,admin)
  }
  assert.equal(search('',1,'us')[0].name,'New York City')
  assert.equal(search('Paris',1,'CA')[0].admin,'Ontario')
  assert.equal(search('San',5,'US').length,5)
  assert.ok(search('San',5,'US').every(c => c.code==='US'))
  assert.deepEqual(search('NonexistentPl4c35'),[])
  assert.deepEqual(search('Berlin',0),[])
})

test('country flights land on the capital record or largest available settlement', () => {
  const capitals = new Map(atlas.cities.filter(city => city.isCapital).map(city => [city.code, city]))
  const algeria = atlas.search('Algeria')[0]
  const algiers = flightTarget(atlas, algeria)
  assert.equal(algiers, atlas.search('Algiers', 1, 'DZ')[0])
  assert.deepEqual([algiers.name, algiers.code, algiers.lat, algiers.lon], ['Algiers','DZ',36.73225,3.08746])
  for (const country of atlas.countries) {
    const target = flightTarget(atlas, country)
    if (country.capital) assert.equal(target, capitals.get(country.code), country.name)
    else if (country.code === 'TK') assert.equal(target, atlas.search('Nukunonu', 1, 'TK')[0])
    else assert.equal(target, country, country.name)
  }
})

test('continent flights reach major cities, leaving Antarctica and specific targets intact', () => {
  for (const continent of atlas.continents) {
    const target = flightTarget(atlas, continent)
    if (continent.code === 'AN') {
      assert.equal(target, continent)
      continue
    }
    assert.equal(target.kind, 'city')
    assert.equal(target.continent, continent.code)
    assert.ok(target.population > 1_000_000)
    assert.ok(atlas.cities.includes(target))
    assert.equal(flightTarget(atlas, target), target)
  }
  for (const kind of ['pin', 'landmark', 'place']) {
    const target = {kind, lat:36.78, lon:3.06, code:'DZ'}
    assert.equal(flightTarget(atlas, target), target)
  }
})
