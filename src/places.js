// Broad camera targets for each continent. Countries and localities come
// from the bundled gazetteer. See public/atlas/places.txt for attribution.
const continentCenters = [
  ['AF', 'Africa', 4, 20],
  ['AN', 'Antarctica', -86, 0],
  ['AS', 'Asia', 40, 94],
  ['EU', 'Europe', 52, 15],
  ['NA', 'North America', 44, -102],
  ['OC', 'Oceania', -20, 150],
  ['SA', 'South America', -15, -59],
]

// Keep the globe's broad map targets separate from local flight arrivals.
const continentArrivals = {
  AF: ['DZ', 'Algiers'],
  AS: ['JP', 'Tokyo'],
  EU: ['FR', 'Paris'],
  NA: ['US', 'New York City'],
  OC: ['AU', 'Sydney'],
  SA: ['BR', 'Rio de Janeiro'],
}

export function flightTarget(gaz, place) {
  if (place.kind === 'continent') {
    const arrival = continentArrivals[place.code]
    if (!arrival) return place
    const [code, name] = arrival
    return gaz.cities.find(city => city.code === code && city.name === name)
      ?? gaz.cities.find(city => city.continent === place.code && city.population > 0)
      ?? place
  }
  if (place.kind !== 'country' || place.population === 0) return place

  // Cities are population-sorted, so the first inhabited place is the
  // fallback for territories without a designated capital.
  let largest
  for (const city of gaz.cities) {
    if (city.code !== place.code) continue
    if (city.isCapital || city.name === place.capital) return city
    if (city.population > 0) largest ??= city
  }
  return largest ?? place
}

const replacements = {ø:'o', ł:'l', đ:'d', ð:'d', ı:'i', ß:'ss', æ:'ae', œ:'oe', þ:'th'}
function fold(text) {
  return text.toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f'‘’ʼ.]/g,'')
    .replace(/[øłđðıßæœþ]/g, c => replacements[c])
    .replace(/[^\p{L}\p{M}\p{N}|]+/gu,' ').trim()
}

// Place names are indexed with their aliases, delimited so that a query
// can match either the full name or a prefix without splitting per city.
function nameKey(name, aliases) {
  return '|' + fold(aliases ? name + '|' + aliases : name) + '|'
}

function matchesArea(area, query) {
  if (!query) return true
  const { local, country } = area
  const match = '|' + query + (query.length < 3 ? '|' : '')
  if (country.includes(match) || local.includes(match)) return true
  // Accept an admin name or abbreviation followed by a country, e.g. TX USA.
  for (let i = query.indexOf(' '); i > 0; i = query.indexOf(' ', i+1)) {
    if (local.includes('|' + query.slice(0,i) + '|') && country.includes('|' + query.slice(i+1))) return true
  }
  return false
}

function createSearch(continents, countries, cities, areas, cityArea, cityNames, countryNames, initials) {
  const regions = [...continents, ...countries]
  const names = regions.map(place => place.kind === 'country' ? countryNames[place.code] : nameKey(place.name))

  return function search(query, limit = 12, countryCode = '') {
    const text = fold(query.replaceAll('|',' '))
    const code = countryCode.trim().toUpperCase()
    if (limit <= 0) return []
    if (!text) {
      if (!code) return cities.slice(0,limit)
      const results = []
      for (const city of cities) {
        if (city.code === code) results.push(city)
        if (results.length >= limit) break
      }
      return results
    }
    const exact = [], prefixes = [], words = []
    const prefix = '|' + text
    if (!code) {
      for (let i=0; i<regions.length; i++) {
        if (names[i].includes(prefix + '|')) exact.push(regions[i])
        else if (names[i].startsWith(prefix)) prefixes.push(regions[i])
        else if (text.length > 2 && (names[i].includes(prefix) || names[i].includes(' ' + text))) words.push(regions[i])
      }
    }

    // Try the whole name first, then split off possible region qualifiers.
    // For instance, "New York NY USA" can contain both an admin and a country.
    const parts = [{key:prefix, area:''}]
    for (let i=text.lastIndexOf(' '); i>0; i=text.lastIndexOf(' ', i-1)) {
      parts.push({key:'|' + text.slice(0,i), area:text.slice(i+1)})
    }
    const first = parts[parts.length-1].key
    const word = ' ' + text
    for (const i of initials.get(text[0]) ?? []) {
      if (exact.length >= limit) break
      if (code && cities[i].code !== code) continue
      const key = cityNames[i]
      if (key.includes(first)) {
        for (const part of parts) {
          if (!key.includes(part.key) || !matchesArea(areas[cityArea[i]],part.area)) continue
          if (key.includes(part.key + '|')) exact.push(cities[i])
          else if (prefixes.length < limit) prefixes.push(cities[i])
          break
        }
      } else if (text.length>2 && words.length<limit && key.includes(word)) {
        words.push(cities[i])
      }
    }
    return exact.concat(prefixes,words).slice(0,limit)
  }
}

async function readPlaces() {
  const response = await fetch('./atlas/places.bin')
  if (!response.ok) throw new Error('Could not load the place index')
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'))
  const data = await new Response(stream).json()
  const continents = continentCenters.map(([code,name,lat,lon]) =>
    ({kind:'continent', name, lat, lon, code, continent:code}))
  const countryNames = {}
  const countries = data.countries.map(([code,name,continent,lat,lon,capital,population,aliases]) => {
    countryNames[code] = nameKey(name,code + '|' + aliases)
    return {kind:'country', name, lat, lon, code, continent, capital, population}
  })
  const byCode = new Map(countries.map(c => [c.code,c]))
  const areas = data.areas.map(([code,admin,abbr]) => ({
    code, admin, local:nameKey(admin,abbr), country:countryNames[code],
  }))
  // Reuse the population-sorted array and store search keys separately so
  // every search returns the same lightweight location objects.
  const cities = data.cities
  const cityArea = new Uint16Array(cities.length)
  const cityNames = new Array(cities.length)
  const initials = new Map()
  for (let i=0; i<cities.length; i++) {
    const [name,area,lat,lon,population,aliases,capital] = cities[i]
    const {code,admin} = areas[area]
    const country = byCode.get(code)
    cityArea[i] = area
    const key = cityNames[i] = nameKey(name,aliases)
    // Search only places with a word starting with the typed character.
    for (let j=1; j<key.length; j++) {
      if (key[j-1] !== '|' && key[j-1] !== ' ') continue
      const initial = key[j]
      if (!initials.has(initial)) initials.set(initial,[])
      const bucket = initials.get(initial)
      if (bucket[bucket.length-1] !== i) bucket.push(i)
    }
    cities[i] = {
      kind:'city', name, lat:lat/1e5, lon:lon/1e5, code, continent:country.continent,
      admin, country:country.name, population, isCapital:!!capital,
    }
    if (i && i % 20000 === 0) await new Promise(resolve => setTimeout(resolve,0))
  }
  const search = createSearch(continents,countries,cities,areas,cityArea,cityNames,countryNames,initials)
  return {continents,countries,cities,search}
}

let loading
export async function loadPlaces() {
  loading ??= readPlaces().catch(error => {
    loading = undefined
    throw error
  })
  return loading
}
