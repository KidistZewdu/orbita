import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {setTimeout as delay} from 'node:timers/promises'
import {test} from 'node:test'
import {parseHTML} from 'linkedom'
import {build} from 'vite'

// Exercise the bundled flight UI in a parsed document. Only the 3D draw
// surface is substituted, so a missing element cannot pass setup silently.
test('Earth flight starts with usable map controls and can re-enter orbit',async t=>{
  const {window,document}=parseHTML(await readFile(new URL('../index.html',import.meta.url),'utf8'))
  const api={
    window,document,innerWidth:940,location:{hash:'#atlas/Algeria'},
    fetch:async path=>{
      assert.match(path,/^\.\/atlas\/(places|borders)\.bin$/)
      return new Response(await readFile(new URL('../public/'+path,import.meta.url)))
    },
    ResizeObserver:class {observe(){}},
    requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{},
  }
  for(const [key,value] of Object.entries(api)) {
    const prior=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{configurable:true,value})
    t.after(()=>{if(prior)Object.defineProperty(globalThis,key,prior);else delete globalThis[key]})
  }
  const result=await build({configFile:false,logLevel:'silent',
    plugins:[{
      name:'stub-gpu',
      enforce:'pre',
      load(id){
        if(id.endsWith('/src/universe.js'))return `
          import {PerspectiveCamera} from 'three'
          export const deepSky=()=>()=>{}
          export function createUniverse() {
            return {camera:new PerspectiveCamera(),draw(){},drawScene(){},resize(){}}
          }
        `
      },
    }],
    build:{write:false,lib:{entry:'src/flight.js',formats:['es'],fileName:'flight'},minify:true}
  })
  const chunk=[result].flat().flatMap(b=>b.output).find(out=>out.type==='chunk' && out.isEntry)
  const {setupFlight}=await import('data:text/javascript;base64,'+Buffer.from(chunk.code+'\n//# sourceURL=flight-test.mjs').toString('base64'))
  const root=document.querySelector('.flight')
  root.hidden=false
  const sound={flight(){},planet(){},transition(){}}
  const flight=setupFlight(root,sound,{matches:true})
  for(const dialog of document.querySelectorAll('dialog'))dialog.close=()=>{}
  flight.enter(2)
  assert.equal(root.querySelector('.starting').hidden,true)
  assert.equal(root.querySelector('.telemetry h2').textContent,'Earth')
  assert.equal(root.querySelectorAll('.map-preview canvas').length,1)
  assert.equal(root.querySelectorAll('.chart-zoom button').length,3)
  assert.doesNotMatch(root.textContent,/function\s*\w*\s*\(/)
  assert.equal(root.querySelector('.map-preview').getAttribute('aria-pressed'),'false')
  const toggle=root.querySelector('.chart-names')
  toggle.click()
  assert.equal(toggle.getAttribute('aria-pressed'),'false')
  flight.enter(2,'atlas')
  assert.equal(root.querySelector('.atlas-tabs').hidden,true)
  for(let i=0;i<250&&!root.querySelector('.atlas-row');i++)await delay(20)
  assert.equal(root.querySelector('.selection-copy strong').textContent,'Algeria')
  assert.equal(root.querySelector('.selection-copy span').textContent,'Arrive in Algiers')
  assert.ok(root.querySelector('.fly-here'))
  flight.enter(2)
  assert.equal(root.querySelectorAll('.map-preview').length,1)
  assert.equal(root.dataset.phase,'space')
  flight.leave()
})
