import './atlas.css'
import { flightTarget,loadPlaces } from './places.js'
import { loadBorders } from './borders.js'
import { landmarks } from './landmarks.js'
import { createAtlasGlobe } from './atlasglobe.js'
import { createLocalWorld } from './localworld.js'
import { parseCoordinates,searchMap } from './earthdata.js'

const glass='<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>'
const pin='<svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/></svg>'
const back='<svg class="flip"><use href="#arrow"/></svg>'
const globeIcon='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.4" ry="9.5"/><path d="M3 12h18"/></svg>'
const menu=`
  <div class="atlas-globe" aria-label="Drag Earth to rotate, scroll to zoom or click a point to pin it"></div>
  <div class="atlas-markers"></div>
  <div class="atlas-shade"></div>
  <div class="atlas-browser">
    <h1>Earth Atlas</h1>
    <form class="atlas-search" role="search">${glass}
      <input type="search" name="location" aria-label="Find a place" placeholder="City, country, landmark or coordinates" maxlength="100" autocomplete="off" spellcheck="false" disabled>
    </form>
    <div class="atlas-tabs" role="group" aria-label="Browse places" hidden>
      <button data-list="world">Continents</button>
      <button data-list="city">Cities</button>
      <button data-list="landmark">Landmarks</button>
    </div>
    <button class="atlas-back" hidden>${back}<span></span></button>
    <div class="atlas-list"><p>Loading the atlas…</p></div>
    <button class="more-places" hidden>${glass}<span>Search OpenStreetMap</span></button>
  </div>
  <div class="atlas-zoom">
    <button aria-label="Zoom in" title="Zoom in"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>
    <button aria-label="Zoom out" title="Zoom out"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button>
    <button aria-label="Reset globe" title="Reset globe">${globeIcon}</button>
  </div>
  <div class="atlas-selection" hidden>
    <div class="selection-copy">${pin}<div><strong></strong><span></span></div></div>
    <button class="fly-here"><svg><use href="#pilot"/></svg>Fly here</button>
  </div>
  <div class="atlas-foot"><span>Drag to rotate &nbsp; · &nbsp; Click to pin</span>
    <button class="atlas-credits">Map data</button></div>
  <div class="atlas-preparing" hidden><div><i></i><span role="status"></span><button>Cancel</button></div></div>`
const coord=(v,pos,neg)=>Math.abs(v).toFixed(4)+'° '+(v>=0?pos:neg)
const coords=p=>coord(p.lat,'N','S')+'  ·  '+coord(p.lon,'E','W')
const fold=q=>q.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
const starCities=['London','New York City','Tokyo','Cairo','Sydney','Cape Town','Rio de Janeiro','Paris','Delhi','Nairobi','Singapore','Lima','Dubai','Los Angeles','Toronto','Manila','Seoul','Santiago','Mumbai','Berlin']

export function setupAtlas(root,universe,reduced,onArrival,exit) {
  const container=document.createElement('section')
  container.className='atlas'
  container.hidden=true
  container.innerHTML=menu
  root.append(container)
  const get=s=>container.querySelector(s)
  const input=get('input'),list=get('.atlas-list'),tabs=get('.atlas-tabs'),up=get('.atlas-back')
  const selection=get('.atlas-selection'),remote=get('.more-places'),preparing=get('.atlas-preparing')
  const globe=createAtlasGlobe(container,universe,choose)
  const about=root.querySelector('.map-data')
  let gaz,borders,regions,continents,featured,selected,level,activeTab='world',pageSize=35
  let query,loading,ready,request,flight,searchJob,approach=0
  let rows=[]
  const country=p=>regions.get(p.code)
  const byContinent=c=>gaz.countries.filter(item=>item.continent===c)
  function note(place) {
    if(place.kind==='continent')return byContinent(place.code).length+' countries & territories'
    if(place.kind==='country')return continents.get(place.continent)?.name||''
    if(place.kind==='pin')return country(place)?.name||'Pinned coordinates'
    return [...new Set([place.admin,country(place)?.name])].filter(Boolean).join(', ')
  }
  function resetSearch() {
    query=''
    input.value=''
    remote.hidden=true
    searchJob?.abort()
  }
  function choose(place) {
    if (!gaz || request) return
    if(place.kind==='pin')place.code=borders.findCountry(place.lat,place.lon)
    selected=place
    if(place.kind==='continent'||place.kind==='country') {
      resetSearch()
      level=place
      activeTab='world'
      pageSize=35
      const extent=borders.extent(place.code)||3
      globe.focus(place,place.kind==='continent'?1.15:Math.min(6.25,Math.max(1.26,Math.sqrt(100/extent))))
      renderList()
    } else {
      globe.focus(place,1.72)
      list.querySelectorAll('.atlas-row').forEach((row,i)=>row.setAttribute('aria-pressed',String(rows[i]===place)))
    }
    updateSelection()
    if (innerWidth<760) input.blur()
  }
  function updateSelection() {
    const focus=selected
    const arrival=flightTarget(gaz,focus)
    selection.hidden=false
    get('.selection-copy strong').textContent=focus.name
    get('.selection-copy span').textContent=arrival!==focus?'Arrive in '+arrival.name:focus.kind==='pin'?coords(focus):note(focus)
    selection.title=arrival.name+' · '+coords(arrival)
    const pins=level?.kind==='country'?gaz.search('',42,level.code):
      level?.kind==='continent'?byContinent(level.code):activeTab==='landmark'?landmarks:featured
    globe.select(arrival===focus?focus:{...arrival,code:focus.kind==='country'?focus.code:''},pins.filter(p=>p!==arrival))
  }
  function browse(tab) {
    resetSearch()
    level=null
    activeTab=tab
    pageSize=35
    renderList()
    updateSelection()
  }
  function results() {
    if (query) {
      const coordinate=parseCoordinates(query)
      if(coordinate) {coordinate.code=borders.findCountry(coordinate.lat,coordinate.lon);return [coordinate]}
      const key=fold(query)
      const monuments=landmarks.filter(item=>fold(item.name).includes(key))
      const matches=gaz.search(query,35)
      return [...monuments.filter(m=>fold(m.name).startsWith(key)),...matches,
        ...monuments.filter(m=>!fold(m.name).startsWith(key))]
    }
    if (level?.kind==='continent')return byContinent(level.code)
    if (level?.kind==='country') {
      const cities=gaz.search('',pageSize+1,level.code)
      return [...landmarks.filter(item=>item.code===level.code),...cities]
    }
    if(activeTab==='landmark')return landmarks
    if(activeTab==='city')return gaz.cities.slice(0,pageSize+1)
    return gaz.continents
  }
  function renderList(items=results(),online=false) {
    rows=items
    list.replaceChildren()
    tabs.hidden=!!level||!!query
    up.hidden=!tabs.hidden
    if(!up.hidden)get('.atlas-back span').textContent=query?'Search results':level.name
    for(const btn of tabs.querySelectorAll('button'))btn.setAttribute('aria-pressed',String(activeTab===btn.dataset.list))
    remote.hidden=!query||online||query.length<3||!!window.orbitaOffline||!!parseCoordinates(query)
    const fragment=document.createDocumentFragment()
    if(!items.length) {
      const p=document.createElement('p')
      p.textContent=query?'No matches. Try another spelling or latitude, longitude.':'Select Fly here or pin a point on the globe.'
      fragment.append(p)
    }
    for(const item of items.slice(0,pageSize)) {
      const row=document.createElement('button')
      row.className='atlas-row'
      row.setAttribute('aria-pressed',String(item===selected))
      if(item.kind==='continent') {
        const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
        svg.setAttribute('viewBox','0 0 40 32')
        svg.setAttribute('class','continent-icon')
        const path=document.createElementNS(svg.namespaceURI,'path')
        path.setAttribute('d',borders.icon(item.code))
        svg.append(path)
        row.append(svg)
      } else if(item.kind==='country') {
        const span=document.createElement('span')
        span.className='place-code'
        span.textContent=item.code
        row.append(span)
      } else row.innerHTML=pin
      const content=document.createElement('span')
      content.className='row-text'
      const name=document.createElement('b')
      name.textContent=item.name
      content.append(name)
      if (item.kind!=='continent' && item.kind!=='country') {
        const subtitle=document.createElement('small')
        subtitle.textContent=note(item)||coords(item)
        content.append(subtitle)
      }
      row.append(content)
      if (item.kind==='continent') {
        const count=document.createElement('span')
        count.className='atlas-count'
        count.textContent=byContinent(item.code).length
        row.append(count)
      }
      row.append(document.createElement('i'))
      row.onclick=()=>choose(item)
      fragment.append(row)
    }
    if(items.length>pageSize) {
      const more=document.createElement('button')
      more.className='atlas-load'
      more.textContent='Show more'
      more.onclick=()=>{
        const old=list.scrollTop
        pageSize+=50
        renderList()
        list.scrollTop=old
      }
      fragment.append(more)
    }
    list.append(fragment)
    list.scrollTop=0
  }
  remote.onclick=async()=>{
    const job=searchJob=new AbortController()
    remote.disabled=true
    get('.more-places span').textContent='Searching…'
    try {
      const results=await searchMap(query,AbortSignal.any([job.signal,AbortSignal.timeout(7000)]))
      if(!job.signal.aborted)renderList(results,true)
    }catch{
      if(!job.signal.aborted)get('.more-places span').textContent='Map search unavailable · Retry'
    }finally{
      remote.disabled=false
      if(get('.more-places span').textContent==='Searching…')get('.more-places span').textContent='Search OpenStreetMap'
    }
  }
  get('.atlas-credits').onclick=()=>about.showModal()
  input.oninput=()=>{
    searchJob?.abort()
    get('.more-places span').textContent='Search OpenStreetMap'
    query=input.value.trim()
    pageSize=35
    renderList()
  }
  get('form').onsubmit=e=>{
    e.preventDefault()
    if(rows[0]) choose(rows[0])
    else if(!remote.hidden) remote.focus()
  }
  up.onclick=()=>{
    if(query) {resetSearch();renderList()}
    else if(level?.kind==='country')choose(continents.get(level.continent))
    else {browse('world');globe.reset()}
  }
  for(const btn of tabs.querySelectorAll('button'))btn.onclick=()=>browse(btn.dataset.list)
  get('.atlas-zoom button:first-child').onclick=()=>globe.magnify(1.65)
  get('.atlas-zoom button:nth-child(2)').onclick=()=>globe.magnify(1/1.65)
  get('.atlas-zoom button:last-child').onclick=()=>globe.reset()
  function abort() {
    request?.abort()
    request=null
    preparing.hidden=true
    flight=null
    approach=0
    container.classList.remove('taking-off')
  }
  function hide() {
    abort()
    searchJob?.abort()
    container.hidden=true
    root.classList.remove('mapping')
  }
  async function fly() {
    if(!selected||request)return
    const job=request=new AbortController()
    const target=flightTarget(gaz,selected)
    get('.atlas-preparing span').textContent='Preparing '+target.name+'…'
    preparing.hidden=false
    globe.focus(target,2.75)
    try {
      const world=await createLocalWorld(target,job.signal)
      if(job.signal.aborted)return
      preparing.hidden=true
      container.classList.add('taking-off')
      flight=world
    }catch(error) {
      if(job.signal.aborted)return
      console.error(error)
      get('.atlas-preparing span').textContent='Couldn’t prepare this view. Try again.'
    }
  }
  get('.fly-here').onclick=fly
  get('.atlas-preparing button').onclick=abort
  function linkedDestination() {
    const route=window.location.hash.split('/')
    if(route[0]!=='#atlas'||!route[1])return
    let name
    try {name=decodeURIComponent(route[1]).trim().slice(0,100)}catch{return}
    const location=regions.get(name.toUpperCase())||
      landmarks.find(item=>fold(item.name)===fold(name))||
      gaz.search(name,6).find(item=>fold(item.name)===fold(name))||parseCoordinates(name)
    if(location) {
      if(location.kind!=='country'&&location.kind!=='continent')browse('city')
      choose(location)
    }
  }
  async function show() {
    root.classList.add('mapping')
    container.hidden=false
    if(ready)return linkedDestination()
    if(loading)return
    loading=true
    try {
      const [places,outlines]=await Promise.all([loadPlaces(),loadBorders()])
      gaz=places;borders=outlines
      regions=new Map(gaz.countries.map(p=>[p.code,p]))
      continents=new Map(gaz.continents.map(p=>[p.code,p]))
      featured=starCities.map(name=>gaz.search(name,5).find(p=>p.kind==='city')).filter(Boolean)
      globe.addBorders(borders)
      input.disabled=false
      selected=landmarks[0]
      browse('world')
      ready=true
      linkedDestination()
    } catch(error) {
      console.error(error)
      list.innerHTML='<p>Couldn’t load the atlas.</p><button class="atlas-load">Retry</button>'
      get('.atlas-load').onclick=show
    } finally {loading=false}
  }
  function key(e) {
    if(e.code==='Escape') {
      if(request)abort()
      else if(query||level) up.click()
      else exit()
    } else if(e.target!==input) {
      if(e.code==='Equal')globe.magnify(1.65)
      if(e.code==='Minus')globe.magnify(1/1.65)
    }
  }
  function draw(dt) {
    if(flight)approach=reduced.matches?1:Math.min(1,approach+dt/1.65)
    globe.draw(dt,reduced.matches,approach)
    if (approach>=1) {
      const world=flight
      hide()
      onArrival(world)
    }
  }
  return {show,hide,draw,key,get active(){return !container.hidden}}
}
