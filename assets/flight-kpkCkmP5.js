import{C as e,D as t,F as n,H as r,I as i,J as a,L as o,Mn as s,N as c,Nn as l,O as u,Q as d,R as f,S as p,Sn as m,U as h,V as g,W as _,X as v,Z as y,Zt as b,_n as x,a as S,an as C,at as w,c as T,ct as E,en as D,fn as O,ft as k,g as A,gn as j,h as M,i as N,k as P,mn as F,mt as I,nt as L,pn as R,pt as z,r as B,rn as V,rt as H,s as U,tn as W,tt as ee,u as G,un as te,ut as ne,v as K,w as re}from"./three-core-CNN8blLM.js";import{a as ie,i as q,n as ae,o as oe,r as se,s as ce}from"./globe-C7eP-PRs.js";import{t as le}from"./three-renderer-CSjrKu1L.js";import{t as ue}from"./index-C8ODHOqh.js";var de=[[`AF`,`Africa`,4,20],[`AN`,`Antarctica`,-86,0],[`AS`,`Asia`,40,94],[`EU`,`Europe`,52,15],[`NA`,`North America`,44,-102],[`OC`,`Oceania`,-20,150],[`SA`,`South America`,-15,-59]],fe={AF:[`DZ`,`Algiers`],AS:[`JP`,`Tokyo`],EU:[`FR`,`Paris`],NA:[`US`,`New York City`],OC:[`AU`,`Sydney`],SA:[`BR`,`Rio de Janeiro`]};function pe(e,t){if(t.kind===`continent`){let n=fe[t.code];if(!n)return t;let[r,i]=n;return e.cities.find(e=>e.code===r&&e.name===i)??e.cities.find(e=>e.continent===t.code&&e.population>0)??t}if(t.kind!==`country`||t.population===0)return t;let n;for(let r of e.cities)if(r.code===t.code){if(r.isCapital||r.name===t.capital)return r;r.population>0&&(n??=r)}return n??t}var me={ø:`o`,ł:`l`,đ:`d`,ð:`d`,ı:`i`,ß:`ss`,æ:`ae`,œ:`oe`,þ:`th`};function he(e){return e.toLowerCase().normalize(`NFD`).replace(/[\u0300-\u036f'‘’ʼ.]/g,``).replace(/[øłđðıßæœþ]/g,e=>me[e]).replace(/[^\p{L}\p{M}\p{N}|]+/gu,` `).trim()}function ge(e,t){return`|`+he(t?e+`|`+t:e)+`|`}function _e(e,t){if(!t)return!0;let{local:n,country:r}=e,i=`|`+t+(t.length<3?`|`:``);if(r.includes(i)||n.includes(i))return!0;for(let e=t.indexOf(` `);e>0;e=t.indexOf(` `,e+1))if(n.includes(`|`+t.slice(0,e)+`|`)&&r.includes(`|`+t.slice(e+1)))return!0;return!1}function J(e,t,n,r,i,a,o,s){let c=[...e,...t],l=c.map(e=>e.kind===`country`?o[e.code]:ge(e.name));return function(e,t=12,o=``){let u=he(e.replaceAll(`|`,` `)),d=o.trim().toUpperCase();if(t<=0)return[];if(!u){if(!d)return n.slice(0,t);let e=[];for(let r of n)if(r.code===d&&e.push(r),e.length>=t)break;return e}let f=[],p=[],m=[],h=`|`+u;if(!d)for(let e=0;e<c.length;e++)l[e].includes(h+`|`)?f.push(c[e]):l[e].startsWith(h)?p.push(c[e]):u.length>2&&(l[e].includes(h)||l[e].includes(` `+u))&&m.push(c[e]);let g=[{key:h,area:``}];for(let e=u.lastIndexOf(` `);e>0;e=u.lastIndexOf(` `,e-1))g.push({key:`|`+u.slice(0,e),area:u.slice(e+1)});let _=g[g.length-1].key,v=` `+u;for(let e of s.get(u[0])??[]){if(f.length>=t)break;if(d&&n[e].code!==d)continue;let o=a[e];if(o.includes(_)){for(let a of g)if(o.includes(a.key)&&_e(r[i[e]],a.area)){o.includes(a.key+`|`)?f.push(n[e]):p.length<t&&p.push(n[e]);break}}else u.length>2&&m.length<t&&o.includes(v)&&m.push(n[e])}return f.concat(p,m).slice(0,t)}}async function et(){let e=await fetch(`./atlas/places.bin`);if(!e.ok)throw Error(`Could not load the place index`);let t=e.body.pipeThrough(new DecompressionStream(`gzip`)),n=await new Response(t).json(),r=de.map(([e,t,n,r])=>({kind:`continent`,name:t,lat:n,lon:r,code:e,continent:e})),i={},a=n.countries.map(([e,t,n,r,a,o,s,c])=>(i[e]=ge(t,e+`|`+c),{kind:`country`,name:t,lat:r,lon:a,code:e,continent:n,capital:o,population:s})),o=new Map(a.map(e=>[e.code,e])),s=n.areas.map(([e,t,n])=>({code:e,admin:t,local:ge(t,n),country:i[e]})),c=n.cities,l=new Uint16Array(c.length),u=Array(c.length),d=new Map;for(let e=0;e<c.length;e++){let[t,n,r,i,a,f,p]=c[e],{code:m,admin:h}=s[n],g=o.get(m);l[e]=n;let _=u[e]=ge(t,f);for(let t=1;t<_.length;t++){if(_[t-1]!==`|`&&_[t-1]!==` `)continue;let n=_[t];d.has(n)||d.set(n,[]);let r=d.get(n);r[r.length-1]!==e&&r.push(e)}c[e]={kind:`city`,name:t,lat:r/1e5,lon:i/1e5,code:m,continent:g.continent,admin:h,country:g.name,population:a,isCapital:!!p},e&&e%2e4==0&&await new Promise(e=>setTimeout(e,0))}return{continents:r,countries:a,cities:c,search:J(r,a,c,s,l,u,i,d)}}var tt;async function nt(){return tt??=et().catch(e=>{throw tt=void 0,e})}var rt=1e4,it=5*rt,at=72;function ot(e,t,n){let r=!1;for(let i=2;i<e.length;i+=2){let a=e[i-1],o=e[i+1];if(a>n==o>n)continue;let s=e[i-2],c=e[i];t<s+(n-a)*(c-s)/(o-a)&&(r=!r)}return r}function st(e,t,n){let r=new Int32Array(e.length),i=0,a=0,o=[];function s(){o.length>1&&n.push({code:t.code,points:o}),o=[]}for(let n=0;n<e.length;n+=2){if(i+=e[n]>>1,a+=e[n+1],r[n]=i,r[n+1]=a,t.west=Math.min(t.west,i),t.east=Math.max(t.east,i),t.south=Math.min(t.south,a),t.north=Math.max(t.north,a),!(e[n]&1))continue;let c=i/rt,l=a/rt,u=o[o.length-1];u&&(Math.abs(u[0]-c)>180||Math.abs(c)===180&&u[0]===c||l<-89.99&&u[1]<-89.99)&&s(),o.push([c,l])}return s(),r}async function ct(){let e=await fetch(`./atlas/borders.bin`);if(!e.ok)throw Error(`Country map unavailable (`+e.status+`)`);let t=e.body.pipeThrough(new DecompressionStream(`gzip`)),[n,r,i]=await new Response(t).json(),a=[],o=new Map;for(let[e,t]of n){let n={code:e,west:1/0,east:-1/0,south:1/0,north:-1/0};n.rings=t.map(e=>st(e,n,a));for(let e=Math.floor(n.south/it);e<=Math.floor(n.north/it);e++)for(let t=Math.floor(n.west/it);t<=Math.floor(n.east/it);t++){let r=e*at+t;o.has(r)||o.set(r,[]),o.get(r).push(n)}}return{lines:a,findCountry:function(e,t){if(!Number.isFinite(e)||!Number.isFinite(t)||Math.abs(e)>90)return``;if(e<-89.99)return`AQ`;let n=((t%360+540)%360-180)*rt,r=e*rt,i=Math.floor(r/it)*at+Math.floor(n/it),a=o.get(i);if(!a)return``;for(let e of a){if(n<e.west||n>e.east||r<e.south||r>e.north)continue;let t=!1;for(let i of e.rings)ot(i,n,r)&&(t=!t);if(t)return e.code}return``},icon:e=>Object.hasOwn(r,e)?r[e]:``,extent:e=>Object.hasOwn(i,e)?i[e]:0}}var lt=[[`Eiffel Tower`,48.85837,2.29448,`FR`,`Paris`,330,138,mn],[`Big Ben`,51.50073,-.12463,`GB`,`London`,96,42,gn],[`Colosseum`,41.89021,12.49223,`IT`,`Rome`,48,119,_n],[`Leaning Tower of Pisa`,43.72295,10.3966,`IT`,`Pisa`,56,42,er],[`Parthenon`,37.97153,23.72673,`GR`,`Athens`,14,58,tr],[`St. Basil’s Cathedral`,55.75252,37.62308,`RU`,`Moscow`,65,78,rr],[`Great Pyramid of Giza`,29.97923,31.1342,`EG`,`Giza`,139,1140,ir],[`Hassan II Mosque`,33.60848,-7.63265,`MA`,`Casablanca`,210,194,ar],[`Burj Khalifa`,25.1972,55.27438,`AE`,`Dubai`,828,152,sr],[`Taj Mahal`,27.17515,78.04214,`IN`,`Agra`,73,141,or],[`Tokyo Tower`,35.65858,139.74543,`JP`,`Tokyo`,333,105,hn],[`Taipei 101`,25.03397,121.56447,`TW`,`Taipei`,508,89,cr],[`Oriental Pearl Tower`,31.2397,121.49981,`CN`,`Shanghai`,468,122,lr],[`Petronas Towers`,3.15789,101.71165,`MY`,`Kuala Lumpur`,451.9,128,ur],[`Marina Bay Sands`,1.28386,103.86068,`SG`,`Singapore`,207,224,dr],[`Sydney Opera House`,-33.85678,151.2153,`AU`,`Sydney`,65,137,fr],[`Statue of Liberty`,40.68925,-74.0445,`US`,`New York`,93,85,pr],[`Empire State Building`,40.74844,-73.98566,`US`,`New York`,443.2,86,mr],[`Golden Gate Bridge`,37.81993,-122.47826,`US`,`San Francisco`,227,1400,hr],[`Space Needle`,47.62051,-122.34928,`US`,`Seattle`,184,68,gr],[`CN Tower`,43.64257,-79.38706,`CA`,`Toronto`,553.3,108,_r],[`El Castillo`,20.68287,-88.56863,`MX`,`Chichén Itzá`,30,72,ei],[`Christ the Redeemer`,-22.95192,-43.21049,`BR`,`Rio de Janeiro`,38,42,ti]],ut=new Map([[mn,-.56],[gn,-1.02],[_n,-.68],[er,-1.53],[tr,-1.09],[rr,-.37],[ir,1.92],[ar,-.62],[sr,-.68],[or,.09],[hn,-.71],[cr,-.47],[lr,-.64],[ur,-.86],[dr,-1.62],[fr,-1.57],[pr,.62],[mr,-.94],[hr,-1.03],[gr,-.7],[_r,-.68],[ei,-.51],[ti,1.29]]),dt=lt.map(([e,t,n,r,i,a,o,s])=>({name:e,lat:t,lon:n,code:r,admin:i,height:a,radius:o,bearing:ut.get(s),kind:`landmark`})),ft=Math.PI,pt=2*ft,{sin:Y,cos:mt}=Math,X=0xf8f6ec,Z=0xc0cdd1,ht=7899541,gt=9917480,_t=0xecaf49,en=4356500,tn=2242376,nn=8500934,Q=0xceaa81,rn=8610380,an=7845793,on=3569260,$=0xefdabc,sn=0xa84931,cn=(e,t)=>{for(let n=0;n<e;n++)t(n*pt/e,n)},ln=(e,t,n)=>[e*Y(n),t,e*mt(n)],un=(e,t,n)=>e+(t-e)*n;function dn(){let e=[],n=[],r=new Map,i=0,a=0,o=0,s=1,u=0;function d(e,t,n,r){let c=[i,a,o,s,u];i+=e*s+t*u,a+=t*s-e*u,o+=n,s=mt(o),u=Y(o),r(),[i,a,o,s,u]=c}function f(t,o,c,l){r.has(t)||r.set(t,new G(t));let d=r.get(t);for(let[t,r,f]of[o,c,l])e.push(i+s*t+u*f,r,a+s*f-u*t),n.push(d.r,d.g,d.b)}function p(e,t,n,r,i){f(e,t,n,r),f(e,t,r,i)}function m(e,t,n,r=!0){for(let r=0;r<t.length;r++){let i=(r+1)%t.length;p(e,t[r],t[i],n[i],n[r])}if(r)for(let r=1;r<t.length-1;r++)f(e,t[0],t[r+1],t[r]),f(e,n[0],n[r],n[r+1])}function h(e,t,n,r,i=16,a=1,o=0){return Array.from({length:i},(s,c)=>[e+r*Y(pt*c/i+o),t,n+a*r*mt(pt*c/i+o)])}function g(e,t,n,r,i=20,a=1){for(let o=1;o<r.length;o++){let[s,c]=r[o-1],[l,u]=r[o];m(e,h(t,s,n,c,i,a),h(t,l,n,u,i,a),!1)}}function _(e,t,n,r,i,a){p(e,[t-i/2,n,r],[t+i/2,n,r],[t+i/2,n+a,r],[t-i/2,n+a,r])}return{local:d,tri:f,quad:p,loft:m,box:function(e,t,n,r,i,a,o,s=i,c=o){let l=(e,n,i)=>[[t+n,e,r+i],[t-n,e,r+i],[t-n,e,r-i],[t+n,e,r-i]];m(e,l(n,i/2,o/2),l(n+a,s/2,c/2))},ring:h,post:function(e,t,n,r,i,a,o=i,s=16,c=1){m(e,h(t,n,r,i,s,c),h(t,n+a,r,o,s,c))},profile:g,oval:function(e,t,n,r,i,a,o=i,s=12){g(e,t,r,Array.from({length:9},(e,t)=>{let r=t*ft/8;return[n-a*mt(r),Math.max(.001,i*Y(r))]}),s,o/i)},bar:function(e,t,n,r,i=r){let a=new l(n[0]-t[0],n[1]-t[1],n[2]-t[2]).normalize(),o=a.clone().cross(Math.abs(a.y)>.99?new l(1,0,0):new l(0,1,0)).normalize(),s=o.clone().cross(a).multiplyScalar(i/2);o.multiplyScalar(r/2);let c=e=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([t,n])=>[e[0]+t*o.x+n*s.x,e[1]+t*o.y+n*s.y,e[2]+t*o.z+n*s.z]);m(e,c(t),c(n))},faces:function(e,t,n){cn(4,(r,i)=>{let a=(i%2?e:t)/2;d(Y(r)*a,mt(r)*a,r,()=>n(i%2?t:e,i))})},panel:_,arch:function(e,t,n,r,i,a){_(e,t,n,r,i,a-i/2);let o=n+a-i/2;for(let n=0;n<10;n++){let a=e=>[t+i*.5*mt(e),o+i*.5*Y(e),r];f(e,[t,o,r],a(ft*n/10),a(ft*(n+1)/10))}},finish:function(r,i,a=0){for(let t=1;t<e.length;t+=3)e[t]=Math.max(0,Math.min(i,e[t])),e[t+1]+=a*e[t];let o=new S;o.setAttribute(`position`,new t(e,3)),o.setAttribute(`color`,new t(n,3)),o.computeVertexNormals(),o.computeBoundingBox();let s=new c;return s.name=r,s.add(new y(o,new H({vertexColors:!0,roughness:.64,metalness:.08,side:2}))),s}}}function fn(e){let t=lt.find(([t])=>t===e.name);if(!t)throw Error(`Unknown landmark `+e.name);let n=dn();return t.at(-1)(n),n.finish(t[0],t[5],n.tilt)}function pn(e,t){let{box:n,bar:r,post:i,local:a}=e,o=t?[[0,43,12],[47,28,9],[93,18,7],[145,12,5],[205,6.7,4],[249,4.8,3],[278,3,2]]:[[0,54,14],[28,42,12],[57,30,11],[116,17,8],[175,10,5.6],[232,6,3.4],[276,4,2.4]],s=t?0xe54921:8410172,c=e=>t&&(e>193&&e<217||e>242&&e<259||e>127&&e<160)?X:s;cn(4,e=>a(0,0,e,()=>{n(Q,o[0][1],0,o[0][1],19,5,19,16,16);for(let e=1;e<o.length;e++){let[t,n,i]=o[e-1],[a,s,l]=o[e],u=(e,r,o)=>[un(n+e*i/2,s+e*l/2,o),un(t,a,o),un(n+r*i/2,s+r*l/2,o)],d=Math.ceil((a-t)/i*.7),f=c((a+t)*.5);for(let n of[-1,1]){for(let e of[-1,1])r(f,u(n,e,0),u(n,e,1),Math.max(.63,i*.143));for(let o=0;o<d;o++){let s=o/d,c=(o+1)/d;if(r(f,u(n,1,s),u(-n,1,c),Math.max(.36,i*.081)),r(f,u(1,n,s),u(1,-n,c),Math.max(.36,i*.081)),e>2){let e=u(-1,1,s),t=u(-1,1,c);e[0]*=n,t[0]*=-n,r(f,e,t,Math.max(.52,i*.123))}let l=u(1,1,s)[2];n>0&&e>2&&r(f,[-l,un(t,a,s),l],[l,un(t,a,s),l],i*.185)}}}if(!t)for(let e=0;e<24;e++){let t=e=>[49*mt(e),9+42*Y(e),51-19*Y(e)],n=t(e*ft/24);r(s,n,t((e+1)*ft/24),2.9),Math.abs(n[0])<32&&r(s,n,[n[0],56,32],.86)}}));let l=t?[[141,36,11],[246,21,6],[275,11,4]]:[[54,74,7],[112,43,7],[273,18,7]];for(let[r,i,a]of l)n(s,0,r,0,i,a,i,i*.94,i*.94),n(tn,0,r+a*.23,0,i+.25,a*.55,i+.25),n(t?X:gt,0,r+a*.81,0,i+1,a*.24,i+1),e.faces(i,i,t=>{for(let n=1;n<12;n++)e.panel(nn,(n/12-.5)*t,r+a*.31,.16,t*.054,a*.31)});if(t)for(let e=0;e<8;e++)i(e%2?s:X,0,279+6.75*e,0,4.1-.43*e,6.75,3.66-.43*e,10);else{n(s,0,280,0,10,10,10,7,7),i(gt,0,290,0,4.8,12,2.7),i(s,0,302,0,1.9,28,.29);for(let e=0;e<4;e++)i(Z,0,302+e*4,0,2.1,1)}}function mn(e){e.local(0,0,.58,()=>pn(e,!1))}function hn(e){e.local(0,0,-.26,()=>pn(e,!0))}function gn(e){let{box:t,post:n,faces:r,panel:i,tri:a,bar:o}=e,s=3688019;t(Q,0,0,0,12.3,60,12.3);for(let e of[4,12,22,32,42,52,59])t($,0,e,0,13,.86,13);r(12.3,12.3,()=>{for(let t=-2;t<=2;t++){for(let n=0;n<5;n++)e.arch(rn,2*t,13+9.7*n,.1,.83,8);i($,2*t-.74,5,.14,.29,54)}}),t(s,0,60,0,13,13,13),r(13,13,()=>{let e=(e,t,n)=>[e*Y(n),66.5+e*mt(n),t];cn(48,(t,n)=>{a(_t,e(0,.16,0),e(4.4,.16,t),e(4.4,.16,t+pt/48)),a(X,e(0,.2,0),e(3.86,.2,t),e(3.86,.2,t+pt/48)),n%4==0&&o(tn,e(2.83,.28,t),e(3.66,.28,t),.24,.13)}),o(s,e(0,.41,0),e(2,.41,-1.03),.34),o(s,e(0,.49,0),e(2.91,.49,1.03),.17);for(let e of[-1,1])t(_t,e*5.73,60,.16,.89,13,.28)});for(let e of[60,72,74])t($,0,e,0,14,1,14);t(s,0,75,0,13,8,13,5,5),t(_t,0,83,0,6,1,6),t(s,0,84,0,5,10,5,.35,.35),n(_t,0,94,0,.43,2,.06);for(let e of[-6,6])for(let t of[-6,6])n(Q,e,74,t,.77,5,.24,6),n(_t,e,79,t,.29,1.7,.05)}function _n(e){let{post:t,box:n,local:r,quad:i}=e;e.local(0,0,.48,()=>{t(Q,0,0,0,96,2,96,80,.83),t(0xb08960,0,2,0,46,.4,46,50,.69);for(let e=0;e<9;e++){let t=46+e*3.5;cn(48,n=>{let r=(e,t,n)=>[e*Y(t),n,e*.78*mt(t)],a=n+pt/48;i(e%2?$:Q,r(t,n,3+e*2),r(t,a,3+e*2),r(t+3.6,a,5+e*2),r(t+3.6,n,5+e*2))})}cn(80,(t,a)=>{let o=7.4*Math.hypot(mt(t),.83*Y(t)),s=Y(t+.72)>.05?4:Y(t+.72)>-.51?3:2;r(93*Y(t),76*mt(t),Math.atan2(.82*Y(t),mt(t)),()=>{for(let t=0;t<s;t++){let r=2+t*11.5,s=(a+t)%4==0?0xb8936f:Q;if(n($,0,r,0,o+.15,1.5,5),n(s,0,r+1.5,0,o*.32,10,4.1),n($,0,r+2,2,.99,8.6,1.2),n($,0,r+10,2,1.77,.72,1.31),t===3)n(s,o*.5,r+1.5,0,o*.8,10,3.4),a%2&&e.panel(rn,o*.5,r+4,1.77,1.9,4.2);else for(let e of[-1,1])for(let t=0;t<4;t++){let n=t=>[e*(o*.5-o*.34*mt(t)),r+8+3.13*Y(t),1.84],a=n(t*ft/8),c=n((t+1)*ft/8);i(s,a,c,[c[0],r+11.5,1.84],[a[0],r+11.5,1.84])}}n($,0,2+s*11.5-.6,0,o+.08,.6,5)})})})}function er(e){let{post:t,local:n}=e;t($,0,0,0,9.55,.6,9.55,32);for(let e=0;e<8;e++){let r=e===0?.6:10+(e-1)*6.4,i=e===0?9.4:e===7?7.6:6.4,a=e===7?5.68:7.78;t($,0,r,0,a+.48,.72,a+.48,32),t(e===0?Q:rn,0,r+.7,0,a-1.53,i-.7,a-1.53,32),cn(e===0?15:30,e=>n(a*Y(e),a*mt(e),e,()=>{t(X,0,r+.69,0,.29,i-1.48,.27,7),t($,0,r+i-.95,0,.44,.36,.44,7)})),t(X,0,r+i-.65,0,a+.38,.65,a+.38,32)}e.tilt=.069}function tr(e){let{box:t,post:n,tri:r,local:i}=e;i(0,0,1.39,()=>{for(let e=0;e<3;e++)t($,0,e*.32,0,33-1.1*e,.32,73-1.1*e);t(Q,0,.96,0,18,9.4,49);for(let e=0;e<8;e++)for(let r=0;r<17;r++){if(e>0&&e<7&&r>0&&r<16)continue;let i=(e-3.5)*4.04,a=(r-8)*4.22;n($,i,.96,a,.99,9.2,.76,12),n(X,i,10.16,a,.82,.45,1.19,12),t($,i,10.61,a,2.34,.4,2.34)}t(Q,0,11,0,31,1.24,70),t($,0,12.24,0,31.7,.37,70.4);for(let t of[-1,1])r($,[-15.7,12.6,35*t],[15.7,12.6,35*t],[0,14,35*t]),e.quad(Q,[0,14,-35.2],[0,14,35.2],[15.7*t,12.61,35.2],[15.7*t,12.61,-35.2])})}function nr(e,t,n,r,i,a,o,s){e.post(_t,n,r,i,a*.83,o*.09,a*.84,24);let c=[[.089,.82],[.16,.94],[.31,1],[.43,.96],[.55,.81],[.71,.45],[.81,.19],[.93,.04]];for(let l=1;l<c.length;l++){let u=(e,t)=>[n+a*c[e][1]*Y(t+e*.12),r+o*c[e][0],i+a*c[e][1]*mt(t+e*.12)];cn(24,(n,r)=>{let i=n+pt/24;e.quad(s&&r%4<2?s:t,u(l-1,n),u(l-1,i),u(l,i),u(l,n))})}e.post(_t,n,r+o*.91,i,a*.064,o*.09,.04,8)}function rr(e){let{box:t,post:n,local:r}=e,i=[3576676,3248064,0xc7342b,3186819];t($,0,0,0,47,3,47),t(sn,0,3,0,40,11,40);function a(i,a,o,s,c,l){r(i,a,0,()=>{n(sn,0,3,0,o,s-3,o*.83,8);for(let e of[.39,.64,.87,1])n($,0,s*e,0,o*.99,1,o*.99,8);cn(8,n=>r(o*.8*Y(n),o*.8*mt(n),n,()=>{t($,0,s*.45,0,.48,s*.52,1.4),e.arch(tn,o*.33,s*.67,.65,o*.32,s*.17)})),n(X,0,s,0,o,3,o*.6,8),n(c,0,s+3,0,o*.62,2),nr(e,c,0,s+5,0,o*.91,o*1.95,l%2?_t:$)})}cn(8,(e,t)=>a(20*Y(e),20*mt(e),t%2?5.7:7.6,t%2?21:29,i[t%4],t)),n(sn,0,13,0,12,21,10,8);for(let e=0;e<7;e++)n(e%2?an:on,0,34+3.1*e,0,11-e*1.17,3.1,9.9-e*1.17,8),n($,0,34+3.1*e,0,11.3-e*1.17,.42,11.3-e*1.17,8);nr(e,_t,0,55.7,0,3.75,9.3)}function ir(e){let{box:t}=e;function n(e,n,r,i,a=!1){let o=Math.ceil(i/3);for(let s=0;s<o;s++){let c=r*(1-s/o),l=a&&s/o>.78?0xffe3b0:[0xdcb177,0xdeae72,0xe2b87f,0xdab078][s%4];t(l,e,s*i/o,n,c,i/o,c,Math.max(.12,c-.83*r/o),Math.max(.12,c-.83*r/o))}}n(0,0,230.3,139),n(-335,347,215.3,136,!0),n(-574,729,103.5,62);for(let e=0;e<3;e++)n(202,-35+e*75,49,31),n(-653+52*e,850,38,23);t(Q,-193,0,344,52,10,85),e.local(67,409,-.25,()=>t(0xd7ac74,0,0,0,492,2,11)),t(Q,336,0,485,63,11,55),e.local(313,436,ft/2,()=>{t(0xd2a168,0,0,-7,19,7,51,14,45),e.oval(0xd8aa72,0,7,-11,8,3,21);for(let n of[-1,1])t(Q,6*n,0,22,5.6,3.3,28),e.oval(0xdbaf78,6*n,2,36,2.8,1.8,1.9);t(0xc19261,0,7,12,15,12,10,10,8),e.oval(Q,0,16,16,3.94,4,3.16),e.oval(0xbd8454,0,19,12,4.72,1.7,4.61)})}function ar(e){let{box:t,faces:n,post:r,local:i,arch:a}=e;i(0,0,.22,()=>{t($,0,0,0,151,1.5,195),t(Q,0,1.5,0,120,22,170),n(120,170,e=>{for(let n=0;n<10;n++){let r=(n-4.5)*e/10;t($,r,1.5,0,e*.089,23,2),a(on,r,1.6,1.12,e*.071,19.8),a(tn,r,1.6,1.18,e*.051,17)}});for(let e of[-42,0,42])t(on,e,23,0,42,9,172,8,150);i(-50,72,0,()=>{t($,0,0,0,25,154,25),n(25,25,()=>{for(let e=0;e<4;e++){a(on,0,33+e*27,.1,17,24),a(Q,0,34+e*27,.2,15,21);for(let t of[-4,0,4])a(tn,t,36+e*27,.3,2.4,13)}}),t(an,0,142,0,26,10,26),t(_t,0,151,0,30,3,30),t($,0,154,0,17,32,17),t(on,0,186,0,22,13,22,2,2);for(let t=0;t<3;t++)e.oval(_t,0,200+t*3,0,2.1-t*.5,1.74);r(_t,0,199,0,.6,11,.07)})})}function or(e){let{box:t,post:n,faces:r,arch:i}=e;t($,0,0,0,106,2,106),t(X,0,2,0,96,5.1,96),t(0xf0eadd,0,7,0,57,24.5,57),r(57,57,()=>{for(let e of[-21,-14,14,21])for(let t of[8,19.5])i(Q,e,t,.13,5.5,10.4),i(rn,e,t+.62,.17,4.5,9.1),i(tn,e,t+.73,.22,2.5,6.7);t(X,0,7,1,21,29,6),i(Q,0,8,4.08,16.6,25),i(7362896,0,8,4.13,15.2,24),i(tn,0,8,4.19,8,14);for(let e of[-1,1])t($,9*e,7,4.05,.58,28,.41),n(X,10*e,34,3,.71,5,.26,8)}),n($,0,31,0,17,7.2,16.8,32),nr(e,X,0,38,0,18,35);for(let t of[-1,1])for(let r of[-1,1]){let i=t*43,a=r*43;n($,20*t,31,20*r,5.2,5.6,4.8,12),nr(e,X,20*t,36.5,20*r,5,10.7),n(X,i,7,a,3,33,1.71);for(let e of[17,28,39])n($,i,e,a,3.3,1.3);n(Q,i,40,a,1.9,4),nr(e,X,i,44,a,2.8,5.4)}t(0xda9b78,0,0,90,24,.3,76),t($,0,.3,90,13,.17,76),t(5548220,0,.47,90,11,.05,76)}function sr(e){let{post:t,local:n,box:r}=e;t(Z,0,0,0,70,12,66,24),cn(3,(e,i)=>n(0,0,e,()=>{for(let e=0;e<9;e++){let n=17-e*1.03,a=49-e*5.6,o=e===0?12:12+57*e+18*i,s=e===0?57+18*i:57;r(en,0,o,a*.5,n*2,s,a),t(e%2?en:6524837,0,o,a,n,s,n,16);for(let e=1;e<=8;e++)t(e===8?Z:nn,0,o+e*s/8-1.05,a,n+.31,1.05,n+.31,16);for(let e of[-1,1]){for(let t=0;t<4;t++)r(Z,n*e,o,a*t/4,.85,s,1.1);r(Z,n*e*.68,o,a+n*.72,1.12,s,1.25)}}}));for(let e=0;e<7;e++){let n=12.3-e*1.45;t(Z,0,509+e*26,0,n,26),t(en,0,511+e*26,0,n+.11,18)}t(Z,0,691,0,4.5,137,.23);for(let e=0;e<5;e++)t(ht,0,690+16*e,0,5-e*.72,3)}function cr(e){let{box:t,bar:n,post:r,faces:i}=e,a=2457473;t(on,0,0,0,92,101,92,59,59);for(let e=0;e<9;e++)t(nn,0,e*11,0,93-3.61*e,1.3,93-3.61*e);let o=41.6;for(let r=0;r<8;r++){let s=100+r*o;t(a,0,s,0,57,o,57,71,71);for(let e=1;e<8;e++){let n=58+14*e/8;t(e===7?on:nn,0,s+e*o/8,0,n,1,n)}t(an,0,s+o-2,0,73,2.4,73),i(57,57,()=>{for(let e=-4;e<=4;e++)n(Z,[e*6.95,s,.65],[e*8.73,s+o,7.64],1.26);e.oval(_t,0,s+o-4,8,2.8,3,.9,8)})}t(nn,0,432,0,29,17,29,33,33),t(a,0,449,0,22,15,22),r(Z,0,464,0,3,44,.28)}function lr(e){let{post:t,oval:n,bar:r}=e;t(ht,0,0,0,67,17,61,24),cn(3,e=>{r(Z,ln(76,1,e),ln(16,114,e),11);let[i,,a]=ln(17,0,e);t($,i,0,a,5,283,5,12);for(let e=0;e<5;e++)n(0xb65374,i,143+e*21,a,8,6,8,10)});for(let[e,r]of[[91,25],[267,22.3],[350,7.5]]){n(0xbf4565,0,e,0,r,r,r,24),t(Z,0,e-.33*r,0,r*1.045,r*.66,r*1.045,32),t(6437228,0,e-r*.23,0,r*1.07,r*.46,r*1.07,32);for(let n=-5;n<=5;n++){let i=n*.24;t($,0,e+r*Y(i),0,r*mt(i)+.25,.4,r*mt(i)+.25,32)}}t(Z,0,276,0,6,75,4.5);for(let e=0;e<10;e++)t(e%2?sn:X,0,355+e*11.3,0,3.8-.34*e,11.3,3.46-.34*e)}function ur(e){let{local:t,box:n,post:r,bar:i}=e;t(0,0,-.69,()=>{for(let e of[-1,1])t(e*38,0,0,()=>{r(Z,0,0,0,34,15,32,24);for(let[e,r,i]of[[15,113,28],[128,82,26],[210,72,23],[282,50,19],[332,38,15],[370,18,11]])for(let a of[0,ft/4])t(0,0,a,()=>{n(en,0,e,0,1.62*i,r,1.62*i);let t=Math.round(r/5.8);for(let a=1;a<=t;a++)n(Z,0,e+r*a/t-1.33,0,i*1.68,1.33,i*1.68);for(let t of[-1,1])for(let a of[-1,1])n(X,t*.8*i,e,a*.8*i,1.74,r,1.74)});r(Z,0,388,0,12,18,6,12),r(ht,0,406,0,3,45.9,.22);for(let e=0;e<6;e++)r(Z,0,408+5*e,0,5.51-e*.54,2.2)});n(Z,0,168,0,44,10,8),n(ht,0,170,0,44,5.8,8.4);for(let e of[-1,1])for(let t of[-3,3])i(X,[0,168,t],[e*20,139,t],2.1)})}function dr(e){let{local:t,box:n,bar:r,post:i,oval:a}=e;t(0,0,1.16,()=>{for(let e of[-107,0,107]){let t=e=>15+33*(1-e/187)**2;for(let i=0;i<11;i++){let a=i*17,o=a+17;n(en,e,a,0,76,17,2*t(a),76,2*t(o));for(let i of[-1,1]){let s=e=>i*(t(e)+.2);for(let t=-4;t<=4;t++)r(X,[e+9.45*t,a,s(a)],[e+9.45*t,o,s(o)],1.8);for(let t=1;t<=4;t++)n(ht,e,a+t*4.2,s(a+t*4.2),76,.56,1.4);for(let t of[-1,1])r(nn,[e+i*38,a,t*s(a)*.67],[e+i*38,o,t*s(o)*.67],1.32)}}}n(X,0,185,0,309,13,43,330,45);for(let e of[-1,1])i(X,e*165,185,0,13,13,24,20,.97),a($,e*167,195,0,25,4,23);n(6403780,-40,198,6,151,1,14),n(6658640,24,198,-9,272,1,15);for(let e=-10;e<=14;e++)i(rn,e*11,199,-10,.54,5,.47,6),a(e%2?4489298:6853698,e*11,204,-10,4.2,3,3.4,7)})}function fr(e){let{local:t,box:n,quad:r,tri:i,bar:a}=e;t(0,0,-.28,()=>{n(Q,0,0,0,117,6,181,112,175),n(0xd1ac8b,0,6,0,111,6,151);for(let e=0;e<16;e++)n($,0,e*.73,98-e*1.76,86,.74,2.14);function e(e,n,o,s,c,l){t(e,n,l,()=>{let e=(e,t,n)=>[n*o*e*(.57+.43*t),12+c*(1-e**1.84)*Math.sin(t*ft*.51),s*(.35-t)+e*e*8];for(let t of[-1,1]){for(let n=0;n<9;n++)for(let i=0;i<8;i++){let o=(r,a)=>e((n+r)/9,(i+a)/8,t);r(n%2?X:0xe8e6db,o(0,0),o(1,0),o(1,1),o(0,1)),n%2==0&&a(0xe6d5bd,o(0,0),o(0,1),.36)}for(let n=0;n<12;n++){let i=e(n/12,1,t),o=e((n+1)/12,1,t),s=[i[0],12,i[2]+5],c=[o[0],12,o[2]+5];r(3682358,i,o,c,s),a(gt,i,s,.39),a(X,i,o,.65)}i(rn,e(0,1,t),[0,12,-.65*s+5],e(1,1,t))}})}for(let[t,n,r]of[[-23,-34,1],[24,-19,.83]])e(t,n,24*r,58*r,53*r,0),e(t,n+28,23*r,44*r,41*r,0),e(t,n+49,21*r,33*r,28*r,ft);e(25,52,15,23,18,ft)})}function pr(e){let{local:t,loft:n,box:r,post:i,ring:a,oval:o,bar:s}=e;t(0,0,.78,()=>{let t=(e=>Array.from({length:22},(t,n)=>ln(e*(n%2?1:.72),0,pt*n/22)))(48);n(rn,t,t.map(([e,,t])=>[e,8,t]));for(let e=0;e<22;e++){let n=e=>[t[e%22][0],8,t[e%22][2]];s(Q,n(e),n(e+1),1.29)}r(Q,0,8,0,29,7,29,23,23),r($,0,15,0,23,17,23,18,18),r(rn,0,32,0,19,3,19),r($,0,35,0,19,10,19),r(Q,0,45,0,21,2,21),e.faces(19,19,()=>{for(let t=-2;t<=2;t++)e.arch(tn,t*3.17,36,.14,1.73,6.81)});let c=[[47,8,0],[54,7.4,.7],[64,5.7,1.21],[70,5.25,.59],[75,6.9,0],[77,3.9,0]];for(let e=1;e<c.length;e++){let t=([e,t,n])=>a(n,e,0,t,18,.74);n(an,t(c[e-1]),t(c[e]))}for(let e=-4;e<=4;e++)s(5675915,[e*1.68,47,5.84-e*e*.163],[e+1.6,68,4-e*e*.094],.48);for(let e=0;e<4;e++)s(on,[-4.74,74-e*1.3,3.42],[4,68-e*1.65,3.86],.73);i(on,0,75,0,1.55,4),o(on,0,79,-.49,2.74,3.41,2.2),o(9421738,0,79,1.06,2.13,2.69,1.83),o(an,0,78.99,2.83,.35,.54,.39,7),i(an,0,80.4,0,3.24,1.25,2.92);for(let t=-3;t<=3;t++){let n=t*ft/7;e.tri(5278589,[2.45*Y(n)-.62,81,0],[2.45*Y(n)+.62,81,0],[5*Y(n),81+4*mt(n),0])}s(an,[-4,73,0],[-8,78,.23],3.5),s(8895137,[-8,78,.23],[-8.7,87,1.32],2.26),i(on,-8.7,85,1.32,.84,4.42),i(an,-8.7,88.86,1.32,1.15,1.08,2.14),o(_t,-8.7,91,1.32,1.2,1.4),i(_t,-8.7,91,1.32,1.16,2,.06,8),s(an,[4.5,73,0],[7.8,68,2],3.1),s(on,[6.81,67,3.33],[5.16,74,4.1],4.47,1.1),s(an,[7.21,68,2.62],[7.33,70,4.38],1.6)})}function mr(e){let{local:t,box:n,post:r,panel:i,faces:a}=e;t(0,0,-.49,()=>{for(let[e,t,r,o]of[[0,22,124,57],[22,34,106,54],[56,40,79,51],[96,167,56,46],[263,35,49,38],[298,19,42,32],[317,13,33,24]])n($,0,e,0,r,t,o),a(r,o,r=>{let a=Math.floor(r/3.19);for(let n=0;n<a;n++)i(3754837,((n+.5)/a-.5)*r,e+1,.21,1.68,t-3);for(let n=1;n<t/4;n++)i(Q,0,e+n*4,.25,r,.54);for(let i of[-1,1])n($,i*r*.41,e,.33,2.4,t,1.15)}),n(X,0,e+t-.82,0,r+1.68,1,o+1.68);r(Z,0,330,0,14,19,9,12),r(ht,0,349,0,8,25,6),r(nn,0,373,0,7.44,8),r(X,0,381,0,3.5,62.2,.23);for(let e=0;e<9;e++)r(ht,0,391+e*5,0,4.23-e*.34,1.9)})}function hr(e){let{local:t,box:n,bar:r}=e,i=0xc74424;t(0,0,.205,()=>{n(5530740,0,65,0,28,2,2736);for(let e of[-9,-3,3,9])n($,e,67,0,.22,.04,2736);for(let e of[-1,1]){let t=e*640;n(Q,0,0,t,50,14,38,46,36);for(let e of[-1,1]){n(i,e*16,14,t,9,213,15,6,10);for(let r of[-1,1])n(0xf56c3a,e*16+r*2,14,t,1,213,14)}for(let e of[39,60,98,139,181,218]){n(i,0,e,t,35,8,9);for(let r=-5;r<=5;r++)n(0x9f3121,r*2.5,e+1.2,t,1.81,5.72,9.1)}for(let t of[-13,13]){n(i,t,59,e*684,1.25,2.44,1368),n(i,t,67,e*684,1.75,1.78,1368);let a=e=>e<640?76+147*(e/640)**2:223-157*(e-640)/728;for(let n=0;n<68;n++){let o=n*20,s=o+20;r(i,[t,a(o),e*o],[t,a(s),e*s],1.77),r(i,[t,67,e*o],[t,a(o),e*o],.64),r(i,[t,60,e*o],[t,67,e*s],1.15),r(i,[t,67,e*o],[t,60,e*s],1.15)}}}})}function gr(e){let{bar:t,post:n}=e;n(Q,0,0,0,23,3,20,18),n(ht,0,3,0,4.3,143,4.3,10),cn(3,e=>{for(let n of[-1,1])t(X,ln(19,3,e+.19*n),ln(5,98,e+.27*n),2.4),t(X,ln(5,98,e+.27*n),ln(15,140,e+n*.18),2.4)});for(let[e,t,r,i,a]of[[Z,139,6,10,23],[en,145,5,23,19],[X,150,2,21,18],[tn,152,4,18,16],[X,156,3,19,10],[0xed7a3c,159,5,10,2],[Z,164,20,1.6,.24]])n(e,0,t,0,i,r,a,24)}function _r(e){let{post:t,local:n,box:r}=e;t(Z,0,0,0,19,340,8,24),cn(3,e=>n(0,0,e,()=>{r(X,0,0,12,16,335,42,5,7),r(tn,0,0,9,4,335,40,2,8)}));for(let[e,n,r,i,a]of[[Z,329,13,13,29],[tn,342,5,29,28],[Z,347,3,28,26],[en,350,5,26,25],[X,355,5,25,20],[Z,360,88,7,5],[tn,448,6,9,8],[X,454,4,8,6],[Z,458,95.3,4,.72]])t(e,0,n,0,i,r,a,32);for(let e=0;e<8;e++)t(sn,0,464+e*10,0,4.2-e*.34,4.3,4-e*.34,16)}function ei(e){let{box:t,faces:n,bar:r,panel:i}=e;for(let e=0;e<9;e++){let n=55.4-e*3.99;t(0xc2b391,0,e*2.67,0,n,2.67,n,n-1,n-1),t(8747362,0,e*2.67+2.3,0,n-.7,.4,n-.7)}t($,0,24,0,13,6,13),n(13,13,()=>{i(tn,0,24,.13,5.84,4.7);for(let e of[-1,1])t(Q,e*1.45,24,.3,.57,4.7,.8);t(Q,0,21.3,3.3,8.2,2.77,6.6);for(let e=0;e<91;e++)t(Q,0,24*e/91,24.5-e*.202,7.1,.32,.37);for(let e of[-3.89,3.89])r($,[e,.53,24.62],[e,24.51,6.19],.99)})}function ti(e){let{local:t,box:n,oval:r,bar:i,post:a,loft:o,ring:s}=e;t(0,0,1.43,()=>{a(9079413,0,0,0,8,8,6,8),o(Z,s(0,8,0,5.9,12,.64),s(0,28,0,3.69,12,.77)),o(0xdae0d9,s(0,25,0,4,12,.75),s(0,32,0,3.8,12,.75));for(let e of[-1,1]){let t=(t,n,r,i)=>[[e*t,n,i],[e*t,r,i],[e*t,r,-i],[e*t,n,-i]];o(0xe5e4dd,t(2,23,32,2.1),t(11.48,27.37,31.69,1.1)),i(Z,[e*11.3,30,0],[e*14,30.5,.1],.82,1.39),n(X,e*13.51,30.48,.4,.41,.54,.74);for(let t=0;t<4;t++)i(0xbec8c9,[e*(.53+t*1.43),8,3.29-t*.43],[e*(.41+t*.86),27,2.68-t*.16],.46)}a(Z,0,30.8,0,1.36,3.5),r(ht,0,35.8,-.25,1.68,2.2,1.57),r(0xe6e4dc,0,35.3,.62,1.45,1.94,1.29),r($,0,35,1.81,.31,.64,.33,7),r(9608863,0,33.97,1.31,.95,.86,.46);for(let e of[-1,1])i(0xb2bab7,[e*1.12,35.79,1.45],[e*.22,35.64,1.9],.15),i(7635067,[e*.87,35.47,1.59],[e*.33,35.41,1.86],.085),i(0xb9c5c4,[e*1.03,30,2.77],[e*8.91,28.07,1.53],.31),i(0xb9c5c4,[e*1.35,30.67,2.71],[e*9.24,29.71,1.56],.23),i(0xb9c5c4,[e*.85,30.8,2.7],[e*.18,26.1,2.78],.34)})}var{clamp:ni,smoothstep:ri,damp:ii}=a,ai=(e,t,n)=>new l(e,t,n),oi=[[-118,26,-34,4.3],[-62,9,-42,8],[0,0,0,10],[125,-51,-65,7],[-200,-30,-163,25],[203,13,-175,20],[-321,40,-260,15],[-26,15,-453,14],[25,8,-22,3.45],[13.4,-1,13,1.56],[-169,95,16,29]],si=[...ue.map(e=>e.name),`Moon`,`Orbital Station`,`Sun`],ci=oi.map(([e,t,n,r],i)=>({id:i,name:si[i],center:ai(e,t,n),radius:r,limit:r*(i===9?1.18:1.085),tint:ue[i]?.tint??[`#bbc4d8`,`#77e6ff`,`#ffcb82`][i-8]}));function li(e,t){return t.distanceTo(e.center)-e.radius}function ui(e){return ci.reduce((t,n)=>li(t,e)<li(n,e)?t:n)}function di(e,t,n){if(n===t)return t;let r=t.center.clone().sub(e.position),i=r.length(),a=ai(0,0,-1).applyQuaternion(e.rotation).dot(r);if(a>0&&r.dot(e.velocity)>0&&r.lengthSq()-a*a<(t.radius*1.3)**2)return t;let o=n.center.distanceTo(e.position);return o<n.radius*6||o<i*.45?n:t}function fi(e,t,n){let r=e.id===5?Math.max(4.3,5.6/t):Math.max(3.42,2.54/t),i=e.id===2?ai(0,.09,1):ai(-.11,.16,1);if(!n)return i.setLength(r*e.radius).add(e.center);let a=n.clone().sub(e.center),o=a.length(),s=Math.min(r*e.radius,Math.max(1.66*e.radius,o*.78)),c=Math.atan2(a.x,a.z),l=ni(a.y/o,-.25,.44);if(i.set(Math.sin(c),.18+.6*l,Math.cos(c)).normalize(),e.id<9){let t=ci[10].center.clone().sub(e.center).normalize(),n=i.dot(t);if(n<.05){let e=t.addScaledVector(i,-n).normalize();i.addScaledVector(e,Math.min(.98,.05-n)).normalize()}}return i.setLength(s).add(e.center)}function pi(e,t=0){for(let n of ci){let r=n.limit+t*n.radius;if(e.distanceToSquared(n.center)<r*r){let t=e.clone().sub(n.center);t.lengthSq()<1e-9&&(t.y=1),e.copy(n.center).add(t.setLength(r))}}return e}function mi(e,t){let n=t.clone().sub(e),r=Math.min(39,n.length()*.12),i=e.clone().lerp(t,.52).add(ai(0,r,0)),a=[e.clone(),pi(i,.5),t.clone()];for(let e=0;e<18;e++){let e=!1;for(let t=1;t<a.length&&!e;t++){let n=a[t-1],r=a[t],i=r.clone().sub(n);for(let o of ci){let s=o.center.clone().sub(n).dot(i)/i.lengthSq();if(!(s>.001&&s<.999))continue;let c=n.clone().addScaledVector(i,s).sub(o.center),l=o.radius*(o.id===5?2.5:1.35);if(c.length()>=l||c.length()>=Math.min(n.distanceTo(o.center),r.distanceTo(o.center))*.999)continue;c.length()<.02&&c.set(0,1,0);let u=c.setLength(l*1.32).add(o.center);a.splice(t,0,pi(u,.28)),e=!0;break}}if(!e)break}return new T(a)}function hi(e,t,n=0){let r=t.center.clone().sub(e),i=r.length(),a=Math.min(.105,t.radius/i),o=Math.asin(ni(r.y/i,-1,1)),s=Math.atan2(-r.x,-r.z);return new I().setFromEuler(new re(ni(o-a,-1.54,1.54),s-n,0,`YXZ`))}var gi=class{position=ai(0,0,0);velocity=ai(0,0,0);rotation=new I;keys=new Set;stick={x:0,y:0};turn=0;bank=0;throttle=0;boost=0;trip=null;elapsed=0;hold=!1;aspect=1.7;start(e,t){let n=ci[e];this.aspect=t,this.stop(),this.position.copy(fi(n,t));let r=e===2?Math.min(.32,t*t*.18):.03;this.rotation.copy(hi(this.position,n,r)),this.bank=this.boost=this.throttle=0}stop(){this.trip=null,this.velocity.setScalar(0),this.release()}release(){this.stick.x=this.stick.y=0,this.turn=0,this.keys.clear()}flyTo(e){this.stop();let t=fi(e,this.aspect,this.position),n;if(this.position.distanceTo(t)<e.radius*.45){let r=e.radius*1.7;n=new T([this.position.clone(),t.clone().add(ai(r,r*.5,0)),t.clone().add(ai(0,r*.6,r*.55)),t])}else n=mi(this.position,t);this.trip={body:e,curve:n,rotation:this.rotation.clone(),duration:3.1+Math.min(4.7,Math.sqrt(n.getLength())*.212),progress:0},this.elapsed=0}steer(e,t){this.trip&&this.stop();let n=new re().setFromQuaternion(this.rotation,`YXZ`);n.y-=e,n.x=ni(n.x-t,-1.54,1.54),n.z=0,this.rotation.setFromEuler(n),this.turn=ni(this.turn+e*2.4,-1,1)}advance(e,t){if(this.hold)return;this.elapsed+=e;let n=this.position.clone(),r=0,i=0,o=0;if(this.trip){let t=this.trip,n=t.progress=Math.min(1,this.elapsed/t.duration),s=ri(n,0,1);this.position.copy(pi(t.curve.getPointAt(s)));let c=hi(this.position,t.body),l=new re().setFromQuaternion(t.rotation,`YXZ`),u=new re().setFromQuaternion(c,`YXZ`),d=ri(n,0,.32),f=new re().setFromQuaternion(this.rotation,`YXZ`),p=e=>Math.atan2(Math.sin(e),Math.cos(e)),m=l.y+p(u.y-l.y)*d,h=a.lerp(l.x,u.x,d);f.y+=ni(p(m-f.y),-e*2.85,e*2.85),f.x+=ni(h-f.x,-e*2.5,e*2.5),f.z=0,this.rotation.setFromEuler(f),o=Math.sin(n*Math.PI),i=o*o,r=Math.sin(n*Math.PI*2)*.08,n>=1&&this.stop()}else{let t=e=>Number(this.keys.has(e)),a=t(`ArrowRight`)-t(`ArrowLeft`),s=t(`ArrowDown`)-t(`ArrowUp`);(a||s)&&this.steer(a*e*1.35,s*e*1.15);let c=t(`KeyD`)-t(`KeyA`)+this.stick.x,l=ai(c,t(`KeyE`)-t(`KeyQ`),t(`KeyS`)-t(`KeyW`)+this.stick.y).clampLength(0,1).applyQuaternion(this.rotation),u=Math.max(0,li(ui(this.position),this.position)),d=3+Math.min(27,u*.68);i=(t(`ShiftLeft`)||t(`ShiftRight`))*l.length(),l.multiplyScalar(d*(1+i*3.8)),this.velocity.lerp(l,1-Math.exp(-e*5));let f=Math.max(1,Math.ceil(this.velocity.length()*e/.65));for(let t=0;t<f;t++)pi(this.position.addScaledVector(this.velocity,e/f)),this.position.clampLength(0,1050);r=ni(c+a+this.turn,-1,1)*.26,this.turn*=Math.exp(-e*5),o=Math.min(1,this.position.distanceTo(n)/Math.max(.001,e*d))}this.bank=ii(this.bank,t?0:-r,6,e),this.throttle=ii(this.throttle,o,7,e),this.boost=ii(this.boost,i,5,e)}};function _i(){let e=[],n=[],r=new G;return{face:function(t,...i){r.setHex(t);for(let t=1;t+1<i.length;t++){e.push(...i[0],...i[t],...i[t+1]);for(let e=0;e<3;e++)n.push(r.r,r.g,r.b)}},mesh:function(r,i){let a=new S;a.setAttribute(`position`,new t(e,3)),a.setAttribute(`color`,new t(n,3)),a.computeVertexNormals();let o=new y(a,r);return o.name=i,o}}}var ea=0xeef4fa,ta=0xcddbe9,na=0x98abc0,ra=5662848,ia=2504787,aa=1186860,oa=396053,sa=0xf46438,ca=0x9cffff,la=(e,t,n)=>e+(t-e)*n;function ua(){let e=new c;e.name=`Orbita survey vessel`;let t=_i(),n=_i(),r=_i(),i=t.face,a=n.face,o=.315,s=.015,l=.647,u;function f(e,t){let n;t.forEach(([t,r,a,o,s],c)=>{let l=[[-.46,1],[.46,1],[.88,.83],[1,.56],[.91,.24],[.55,0],[-.55,0],[-.91,.24],[-1,.56],[-.88,.83]].map(([n,i])=>[e+n*r,la(o,a,i),t]);if(!c)i(ra,...l);else{let e=[s,s,na,ia,ra,aa,ra,ia,na,s];for(let t=0;t<l.length;t++){let r=(t+1)%l.length;i(e[t],n[t],n[r],l[r],l[t])}}n=l}),i(aa,...n)}f(0,[[-1.035,.018,.006,-.022],[-.95,.057,.033,-.048,ra],[-.65,.116,.079,-.093,ea],[-.38,.167,.103,-.135,ta],[-.12,.197,.115,-.144,ia],[.08,.174,.123,-.131,ea],[.23,.145,.091,-.116,ta],[.25,.144,.088,-.11,ia],[.415,.108,.053,-.074,na],[.49,.072,.023,-.055,aa]]);for(let[e,t,n,a,o]of[[-.735,.044,.068,.072],[-.5,.093,.091,.184],[-.346,.102,.11,.213],[-.334,.103,.11,.213,!0],[-.14,.091,.118,.193],[-.123,.092,.119,.192,!0],[.016,.058,.12,.14]]){let s=[[-1,0],[-.77,.66],[-.39,.98],[.39,.98],[.77,.66],[1,0]].map(([r,i])=>[r*t,la(n,a,i),e]);if(u)for(let e=0;e<5;e++){let t=[926784,1990795,864345,1650256,529968][e];(o?i:r.face)(o?ra:t,u[e],u[e+1],s[e+1],s[e])}u=s}i(ia,...u),i(ra,[-.066,.008,.492],[.066,.008,.492],[.052,-.043,.492],[-.052,-.043,.492]),i(oa,[-.057,.003,.494],[.057,.003,.494],[.044,-.031,.494],[-.044,-.031,.494]),a(4767743,[-.04,-.006,.496],[.04,-.006,.496],[.036,-.015,.496],[-.036,-.015,.496]);for(let e of[-1,1]){let t=(t,n,r)=>[t*e,n,r];i(ia,t(.005,.123,.103),t(.066,.123,.103),t(.031,.094,.23),t(.005,.094,.23)),i(na,t(.006,.125,.107),t(.054,.125,.107),t(.025,.099,.218),t(.006,.099,.218)),i(ra,t(.004,.088,.277),t(.048,.088,.277),t(.025,.066,.372),t(.004,.066,.372));let n=[[.084,-.69,.34,.018,.063],[.22,-.445,.43,.014,.056],[.455,-.085,.395,.004,.05],[.691,.18,.465,-.029,.036],[.83,.334,.555,-.048,.028],[.966,.48,.625,-.045,.02],[1,.54,.615,-.018,.013]];for(let e=1;e<n.length;e++){let r=(r,i,a=0)=>{let[o,s,c,l,u]=n[e].map((t,i)=>la(n[e-1][i],t,r));return t(o,l+u*a,la(s,c,i))},a=(e,t,n,a,o)=>{i(e,r(0,t,a),r(1,t,a),r(1,n,o),r(0,n,o))};a(ra,0,.095,0,1),a(ia,.095,.85,1,1),a(na,.85,1,1,-.32),a(aa,1,0,-.32,0);let o=(e,t,n,a,o)=>{i(e,r(t,a,1.05),r(n,a,1.05),r(n,o,1.05),r(t,o,1.05))},s=e===4?.26:.015,c=e===5?.72:.978;if(o(e===5?ta:ea,s,c,.109,.57),o(e===4?na:ta,s,c,.585,.79),e===4&&o(sa,.015,.246,.109,.79),e===3)for(let e=0;e<4;e++){let t=.19+e*.083;i(ia,r(.05,t,1.12),r(.37,t,1.12),r(.32,t+.046,1.12),r(.05,t+.046,1.12))}}a(e<0?0xff5342:6881258,t(.947,-.024,.582),t(.995,-.005,.59),t(.995,-.011,.624),t(.947,-.032,.618)),f(e*.187,[[-.418,.015,.046,-.015],[-.1,.082,.085,-.083,ea],[.18,.084,.081,-.088,ra],[.384,.069,.05,-.052,ia],[.43,.044,.034,-.044,aa]]),f(e*o,[[-.305,.018,.04,-.022],[-.13,.086,.107,-.062,ta],[.035,.117,.15,-.089,ea],[.086,.127,.15,-.102,aa],[.165,.138,.16,-.115,ea],[.379,.145,.164,-.12,ta],[.402,.144,.161,-.12,ia],[.518,.138,.15,-.112,ea],[.535,.13,.142,-.108,ra]]),i(aa,t(.263,.164,.161),t(.367,.164,.161),t(.374,.168,.37),t(.256,.168,.37));for(let e=0;e<6;e++){let n=.184+.031*e;i(ra,t(.273,.17,n),t(.357,.17,n),t(.357,.173,n+.014),t(.273,.173,n+.014))}let r=(e,n,r=0)=>t(la(.432,.591,e)+r,la(.037,.308,e),la(la(.049,.417,n),la(.421,.512,n),e)),c=(e,t,n,a,o,s)=>i(e,r(t,a,s),r(t,o,s),r(n,o,s),r(n,a,s));for(let e of[-1,1])c(ea,0,.89,0,1,e*.009),c(ia,.89,1,0,1,e*.009),c(na,0,.85,.7,1,e*.0098),c(ia,0,.8,0,.17,e*.01),c(sa,.745,.825,.15,.96,e*.011);for(let e of[0,1])i(ia,r(0,e,-.009),r(1,e,-.009),r(1,e,.009),r(0,e,.009));i(ra,r(1,0,-.009),r(1,1,-.009),r(1,1,.009),r(1,0,.009)),a(ca,r(.91,.8,-.011),r(1,.8,-.011),r(1,1,.011),r(.91,1,.011));let u=(e,n,r)=>{let i=r*Math.PI/16;return t(o+e*Math.cos(i),s+e*Math.sin(i),n)};for(let e=0;e<32;e++){let t=(t,n,r,a,o,s=i)=>s(o,u(t,n,e),u(t,n,e+1),u(r,a,e+1),u(r,a,e));t(.127,.526,.133,.56,ra),t(.133,.56,.13,.603,e%2?ia:aa),t(.13,.603,.129,.614,na),t(.129,.614,.117,l,e%2?ra:na),t(.117,l,.105,l,ia),t(.105,l,.095,.639,1351679,a),t(.095,.639,.079,.64,e%2?aa:ia),t(.079,.64,.07,.629,6483199,a),t(.07,.629,.056,.62,ca,a),a(0xffffff,u(.056,.62,e),u(.056,.62,e+1),u(0,.62,0))}}return e.add(t.mesh(new L({vertexColors:!0,side:2,shininess:39,specular:4609642}),`Airframe`),r.mesh(new L({vertexColors:!0,side:2,shininess:85,specular:0xb6f8ff}),`Canopy`),n.mesh(new d({vertexColors:!0,side:2}),`Running lights`)),{object:e,update:da(e,o,s,l)}}function da(e,n,r,i){let a=[],o=[],s=[];for(let e of[-1,1]){let t=(t,s,c)=>{a.push(n*e,r,i),o.push(t,s,c)},c=a.length/3;t(-1,-1,1),t(1,-1,1),t(1,1,1),t(-1,1,1),s.push(c,c+1,c+2,c,c+2,c+3);for(let e=0;e<=10;e++)for(let n=0;n<=16;n++){let r=a.length/3,i=r-16-1;t(2*Math.PI*n/16,e/10,0),n&&e&&s.push(i-1,i,r,r,r-1,i-1)}}let c=new S;c.setAttribute(`position`,new t(a,3)),c.setAttribute(`parameters`,new t(o,3)),c.setIndex(s);let l=new R({transparent:!0,depthWrite:!1,blending:2,side:2,uniforms:{power:{value:0},pulse:{value:0},boost:{value:0}},vertexShader:`
      attribute vec3 parameters;
      varying vec3 v;
      uniform float power, pulse, boost;
      void main(){
        v = parameters;
        vec4 pos = modelViewMatrix * vec4(position,1.);
        if (v.z > .5) {
          float scale = length(modelViewMatrix[0].xyz);
          pos.xyz += vec3(v.xy * vec2(.425,.283),.012) * scale;
        } else {
          float r = .071 * (1. - pow(v.y,.78)) * (1. + .068 * sin(21.*v.y - pulse));
          vec3 offset = vec3(r*cos(v.x), r*sin(v.x), v.y * (.092 + .33*power + .37*boost));
          pos += modelViewMatrix * vec4(offset,0.);
        }
        gl_Position = projectionMatrix * pos;
      }
    `,fragmentShader:`
      varying vec3 v;
      uniform float power, pulse, boost;
      void main(){
        vec3 blue = vec3(.025,.48,1.);
        if (v.z > .5) {
          float d = length(v.xy * vec2(1.5,1.));
          float haze = (1. - smoothstep(.06,.98,d)) * exp(-1.75*d);
          float star = exp(-abs(v.y)*53.) * (1.-smoothstep(.0,.99,abs(v.x)));
          gl_FragColor = vec4(blue*haze + vec3(.52,.81,1.)*star, .54 + .25*power + .12*boost);
        } else {
          float axial = 1.-v.y;
          vec3 tint = mix(blue,vec3(.64,.96,1.),axial*axial);
          float wave = .94 + .06*sin(21.*v.y-pulse);
          gl_FragColor = vec4(tint, pow(axial,1.35) * wave * (.34+.26*power+.12*boost));
        }
      }`});l.forceSinglePass=!0;let u=new y(c,l);u.name=`Twin plasma jets`,u.frustumCulled=!1,e.add(u);let{pulse:d,power:f,boost:p}=l.uniforms;return(e,t=0,n=0)=>{d.value=e*12%(2*Math.PI),f.value=t,p.value=n}}var fa=Math.PI*2;function pa(e,n,r,i,a,o){let s=e+n/2,c=e-n/2,l=r/2,u=-l,d=[[s-a,l],[c+a,l],[c,l-a],[c,u+a],[c+a,u],[s-a,u],[s,u+a],[s,l-a]],f=[],p=e=>d.map(([t,n])=>[t*Math.cos(e),t*Math.sin(e),n]),m=p(-i/2);for(let e=1;e<7;e++)f.push(...m[0],...m[e],...m[e+1]);for(let e=1;e<=o;e++){let t=p(i*(e/o-.5));for(let e=0;e<8;e++){let n=(e+1)%8;f.push(...m[e],...t[e],...m[n],...t[e],...t[n],...m[n])}m=t}for(let e=1;e<7;e++)f.push(...m[0],...m[e+1],...m[e]);let h=new S;return h.setAttribute(`position`,new t(f,3)),h.computeVertexNormals(),h}var ma=0xf3f0e7,ha=0xced6df,ga=8950687,_a=5858940,eo=1582395,to=791328,no=0xe98931,ro=0xa36c39,io=9825535,ao=0xf3faff,oo=0xffd397,so=4448255;function co(){let e=new c,t=new c,n=new c;e.add(t),t.add(n),t.rotation.set(-.68,-.19,.17,`ZXY`),t.scale.setScalar(.001);let r=new H({roughness:.43,metalness:.2}),i=new H({roughness:.25,metalness:.34}),a=new d({toneMapped:!1}),s=new d({toneMapped:!1}),u=new B,f=new x(1,10,6),p=e=>new M(1,1,1,e).rotateX(Math.PI/2),m=p(12),h=p(24),g=p(64);function _(e){let t=new Map,n=new v,i=e=>n.makeRotationZ(e);function a(e,i,a,o,s,c=1,u=1,d=1,f=r,p){let m=t.get(f);m||t.set(f,m=new Map);let h=m.get(e);h||m.set(e,h=[]);let g=new v;p&&g.makeRotationFromQuaternion(p),g.scale(new l(c,u,d)).setPosition(a,o,s).premultiply(n),h.push({matrix:g,tint:i})}let c=(...e)=>a(u,...e);return{turn:i,part:a,box:c,drum:(e,t,n,r,i,o,s)=>a(i>60?g:i>18?h:m,e,t,n,r,i,i,o,s),strut:function(e,t,n,i,a,o,s,u){let d=new l(a-t,o-n,s-i),f=d.length(),p=new I().setFromUnitVectors(new l(0,0,1),d.normalize());c(e,(t+a)/2,(n+o)/2,(i+s)/2,u,u,f,r,p)},lamp:(e,t,n,r=5)=>a(f,so,e,t,n,r,r,r,s),finish:function(){for(let[n,r]of t)for(let[t,i]of r){let r=new o(t,n,i.length);i.forEach(({matrix:e,tint:t},n)=>{r.setMatrixAt(n,e),r.setColorAt(n,new G(t))}),e.add(r)}}}}let y=_(n),b=fa/48,S=pa(746,120,82,b,8,3),C=pa(746,136,106,b*.957,15,3),w=pa(647,13,21,b,3,3);for(let e=0;e<48;e++){y.turn(e*b),y.part(S,eo,0,0,0),y.part(C,[ma,ha,ma,0xe0e2dd][e%4],0,0,0),y.part(w,_a,0,0,0),y.box(ga,662,0,0,38,14,15),y.box(eo,814,0,0,3,96,33),y.box(e%4==0?no:ga,815,0,27,3,84,7);for(let t=-3;t<=3;t++)y.box((e*5+t)%4?io:oo,816,t*12,1,3,7,9,a);for(let t of[-1,1]){y.box(eo,759,0,t*53,32,88,5),y.box(_a,716,0,t*53,27,75,6),y.box(e%4==0?no:ma,716,0,t*57,24,67,5);for(let n=-3;n<=3;n++){let i=(e+3*n)%5?(e+n)%3?ao:io:_a;y.box(i,760,n*11,t*56,9,6,2,i===_a?r:a)}y.box(ha,784,0,t*54,10,78,6),e%2&&y.box(no,738,0,t*54,5,78,3)}e%4==2&&(y.box(_a,825,0,0,32,31,42),y.lamp(844,0,0,8))}y.drum(eo,0,0,0,175,115);for(let e=0;e<6;e++){y.turn(e*fa/6),y.box(eo,419,0,0,520,46,47);for(let e=0;e<8;e++){let t=169+e*63;y.box(e%4==0?_a:ha,t+30,0,0,57,50,52),y.box(e%4==0?no:eo,t+30,0,27,47,10,3);for(let n of[-1,1]){let r=e%2?-36:36;y.strut(ga,t,r,n*34,t+63,-r,n*34,7),y.strut(ha,t,n*36,r,t+63,n*36,-r,6)}}for(let e of[-1,1]){for(let t of[-1,1])y.box(ma,419,e*36,t*34,518,10,10),y.strut(_a,502,e*36,t*34,675,e*121,t*26,11),y.strut(ga,153,e*60,t*68,331,e*36,t*34,12);y.box(_a,427,e*36,0,12,14,77)}let t=e%2==0?231:173;y.box(eo,743,0,0,186,117,124),y.drum(lo(e),744,0,0,68,t),y.drum(_a,744,0,0,72,44),y.box(no,835,0,0,12,80,48),y.lamp(847,0,0,9);for(let e of[-1,1])y.drum(ga,744,e*72,0,24,t*.63),y.drum(ma,744,e*72,0,26,t*.43),y.drum(_a,744,0,e*(t/2-5),71,12),y.drum(eo,744,0,e*(t/2+3),53,8),y.drum(no,744,0,e*(t/2+8),40,6),y.drum(to,744,0,e*(t/2+12),32,4),y.drum(io,744,0,e*(t/2+15),20,3,a),y.drum(eo,744,0,e*(t/2+17),16,3),y.lamp(795,0,e*(t/2+4))}y.finish();let T=_(t);T.drum(_a,0,0,0,123,584);for(let e of[-1,1]){for(let[t,n,r,i]of[[64,182,14,ha],[79,161,22,eo],[93,169,10,ma],[124,146,53,ga],[161,150,22,to],[177,154,10,no],[189,149,13,ma],[217,114,48,eo],[248,117,13,ga],[274,126,44,ha],[299,105,9,eo],[312,98,19,ma],[334,82,27,_a],[350,87,11,ha],[360,72,12,to]])T.drum(i,0,0,e*t,n,r);T.drum(io,0,0,e*368,59,5,a),T.drum(eo,0,0,e*372,54,6),T.drum(ga,0,0,e*377,31,5),T.drum(to,0,0,e*380,25,3);for(let t=0;t<24;t++)T.turn(fa*t/24),T.box(lo(t),144,0,e*124,18,33,46),T.box(t%4?io:oo,151,0,e*161,4,24,7,a),T.box(lo(t+1),128,0,e*274,11,29,35),T.box(eo,134,0,e*275,3,19,8),t%3==0&&(T.drum(ma,143,0,e*229,23,58),T.drum(_a,143,0,e*259,19,7),T.box(ga,88,0,e*340,17,19,52),T.lamp(88,0,e*368,4))}for(let e=0;e<2;e++){T.turn(Math.PI*e);let t=-220;T.box(eo,551,0,t,798,26,26);for(let e of[-1,1]){T.box(ma,545,e*18,t,805,7,12),T.strut(ga,151,0,t+e*59,410,0,t,14);for(let t=0;t<11;t++)T.strut(no,165+t*70,e*18,-206,235+t*70,-e*18,-206,5)}for(let e=0;e<3;e++){let n=438+e*192;T.box(no,n,0,t,52,65,48);for(let e of[-1,1]){let r=e*131;T.box(ro,n,r,t,181,202,9),T.box(1319771,n,r,t,174,194,12,i);for(let e=-2;e<=2;e++)T.box(6520753,n+e*29,r,t,2,194,14);for(let e=-3;e<=3;e++)T.box(e===0?no:5401238,n,r+24*e,t,174,2,14);T.box(ga,n,r+e*101,t,181,5,12)}}T.box(_a,933,0,t,34,52,48),T.lamp(957,0,t,9)}T.finish();function E(e){n.rotation.z=.28+e*.037;let t=.5+.5*Math.cos(e*3.4);s.color.setScalar(.32+.68*t**4)}return E(0),{object:e,update:E}}function lo(e){return e%2?ha:ma}var uo=ci[10].center,fo=Math.PI/180;function po(e){return()=>(e=e*16807%0x7fffffff)/0x7fffffff}function mo(e){let t=new p(0xfff5eb,3.2);t.position.set(-6,6,1.5);let r=new p(8307967,2.4);return r.position.set(3,2,-4),e.add(t,r,new n(0xb3d7ff,6447750,1.55)),{key:t,rim:r}}function ho(e){let n=new c;e.add(n);let i=new R({uniforms:{panorama:{value:null}},side:1,depthWrite:!1,vertexShader:ce,fragmentShader:`
      varying vec2 coord;
      uniform sampler2D panorama;
      void main() {
        vec3 stars = texture2D(panorama, coord).rgb;
        float dust = exp(-abs(coord.y-.5)*11.);
        vec3 base = mix(vec3(.007,.013,.034),vec3(.033,.075,.154),dust);
        gl_FragColor = vec4(base + stars*vec3(1.25,1.69,2.05),1.);
      }`}),a=new y(new x(3700,64,48),i);a.rotation.set(.13,Math.PI*.5+.3,.43),a.renderOrder=-4,n.add(a),oe(`sky.jpg`).then(e=>{i.uniforms.panorama.value=e});let o=po(793),s=[],u=[];for(let e=0;e<17e3;e++){let e=o()*2-1,t=o()*Math.PI*2,n=Math.sqrt(1-e*e);s.push(n*Math.sin(t)*3e3,n*Math.cos(t)*3e3,e*3e3),u.push(o()**9,o())}let d=new S;d.setAttribute(`position`,new t(s,3)),d.setAttribute(`star`,new t(u,2));let f=new z(d,new R({depthWrite:!1,transparent:!0,blending:2,vertexShader:`
      attribute vec2 star;
      varying vec2 shine;
      void main() {
        shine=star;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=2.+star.x*10.;
      }`,fragmentShader:`
      varying vec2 shine;
      void main(){
        float d = distance(gl_PointCoord, vec2(.5))*2.;
        float intensity = exp(-d*5.) * .45+exp(-d*d*mix(10.,45.,shine.x));
        vec3 hue = mix(vec3(.52,.76,1.),vec3(1.,.8,.64),pow(shine.y,5.));
        gl_FragColor=vec4(hue,(.52 + shine.x)*intensity);
      }`}));f.renderOrder=-3,n.add(f);let p=new S,m=[],h=[];for(let e=0;e<950;e++){let e=o()*80,t=o()*80,n=o()*80;m.push(e,t,n,e,t,n),h.push(0,1)}p.setAttribute(`position`,new t(m,3)),p.setAttribute(`end`,new t(h,1));let g=new r(p,new R({transparent:!0,depthWrite:!1,blending:2,uniforms:{velocity:{value:new l},intensity:{value:0}},vertexShader:`
      attribute float end;
      uniform vec3 velocity;
      uniform float intensity;
      varying float fade;
      void main(){
        vec3 spot = mod(position-cameraPosition,80.)-40.;
        float dist=length(spot);
        fade= (1.-smoothstep(20.,40.,dist))*smoothstep(1.,5.,dist)*intensity*(1.-.86*end);
        gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+spot-velocity*end,1.);
      }`,fragmentShader:`
      varying float fade;
      void main(){gl_FragColor=vec4(.61,.82,1.,fade);}
    `}));return g.frustumCulled=!1,e.add(g),(e,t,r,i,a)=>{n.position.copy(e.position);let{velocity:o,intensity:s}=g.material.uniforms;o.value.copy(t).multiplyScalar((.03+i*.038)/Math.max(.004,r)).clampLength(0,10),s.value=a?0:Math.min(.65,o.value.length()*.49),g.visible=s.value>.005}}function go(t){let n=po(5635),r=new o(new e(1,0),new L({flatShading:!0,color:0x9c9185,shininess:2}),2200),i=new E;for(let e=0;e<r.count;e++){let t=n()*Math.PI*2,a=138+n()*34,o=.035+n()**4*.56;i.scale.set(o,o*(.4+n()),o*.73),i.position.set(Math.sin(t)*a-8,(n()-.5)*13+Math.cos(t)*17,Math.cos(t)*a-17),i.rotation.set(n()*3,n()*3,n()*3),i.updateMatrix(),r.setMatrixAt(e,i.matrix)}t.add(r)}function _o(e,t){if(e.image.width<=t)return;let n=document.createElement(`canvas`);n.width=t,n.height=Math.round(t*e.image.height/e.image.width),n.getContext(`2d`).drawImage(e.image,0,0,n.width,n.height),e.image=n}function es(e,t){let n=new d({color:0xffaa43}),r=new y(new x(t.radius,64,40),n);r.position.copy(t.center),oe(`planets/2k_sun.jpg`).then(e=>{n.color.setRGB(1.12,.89,.46),n.map=e,n.needsUpdate=!0});let i=new y(new k(t.radius*9,t.radius*9),new R({transparent:!0,depthWrite:!1,blending:2,vertexShader:ce,fragmentShader:`
      varying vec2 coord;
      void main(){
        vec2 p=(coord-.5)*9.;
        float h=max(0.,length(p)-1.);
        float haze=(.16*exp(-h)+.56*exp(-6.*h)+.8*exp(-60.*h));
        haze+=.32*exp(-abs(p.y)*55.-abs(p.x)*.65);
        gl_FragColor=vec4(1.,.59,.19,haze*(1.-smoothstep(3.,4.5,length(p))));
      }`}));return i.position.copy(t.center),e.add(r,i),(e,t)=>{i.lookAt(e.position),r.rotation.y=t*.008}}function ts(e,t){let{id:n,center:r,radius:i}=t;if(n===10)return es(e,t);if(n===9){let t=co();return t.object.position.copy(r),t.object.scale.setScalar(i),e.add(t.object),(e,n)=>t.update(n)}let a=new c;a.position.copy(r),a.scale.setScalar(i),a.rotation.order=`ZXY`,a.rotation.x=(n===2?24:n===5?12:n===4?-7:6)*fo,a.rotation.z=(n===5?10:ue[n]?.tilt??-5)*fo,e.add(a);let o=new y(new x(1,96,64),new d({color:t.tint}));a.add(o);let s=uo.clone().sub(r).normalize(),u={sun:{value:new l},localSun:{value:new l},time:{value:0},tint:{value:new G(t.tint).convertLinearToSRGB()}},f={FLIGHT:1};n===2&&(f.EARTH=1);function p(e,t){return new R({vertexShader:ce,fragmentShader:e,uniforms:u,defines:f,...t})}let m=new y(new k(3,3),p(ae,{transparent:!0,depthWrite:!1}));m.position.copy(r),e.add(m);let h;n===5&&(h=new y(new C(1.12,2.35,180),p(q,{transparent:!0,depthWrite:!1,side:2})),h.rotation.x=-Math.PI/2,a.add(h),h.updateWorldMatrix(!0,!1),u.localSun.value.copy(s).transformDirection(h.matrixWorld.clone().invert())),o.visible=m.visible=!1,h&&(h.visible=!1),se(n).then(e=>{for(let[t,r]of Object.entries(e))t!==`bands`&&_o(r,n===2?2048:1024),u[t]={value:r};o.material.dispose(),o.material=p(ie),o.visible=m.visible=!0,h&&(h.visible=!0)}).catch(()=>{o.visible=!0});let g=-Math.PI/2-(ue[n]?.angle??0)*fo;return(e,t,r)=>{u.sun.value.copy(s).applyQuaternion(r),u.time.value=t,o.rotation.y=g+t*(n===1||n===6?-.009:.009);let a=m.position.distanceTo(e.position);m.lookAt(e.position),m.scale.setScalar(i*a/Math.sqrt(Math.max(.01,a*a-i*i)))}}function ns(e){let t=new le({canvas:e,antialias:!0,powerPreference:`high-performance`});t.autoClear=!1;let n=new O;n.background=new G(198421);let r=new ne(57,1,.05,4800),i=ho(n);mo(n),go(n);let a=ci.map(e=>ts(n,e)),o=new O,s=mo(o),c=ua();o.add(c.object);let u=new ne(35,1,.1,60),d=new l,f=new I,p=new l,m,h=[0xff9e5c,0xff6820,0xff7133,0xf74223,0xffb883,0xffde8b,7404543,6456575];function g(e,n,r,i,a,l,d=null,f=2){if(t.clear(),t.render(e,n),!a){let e=d!==null;s.key.color.setHex(e?f>=6?9620223:0xffb994:0xfff5eb),s.key.intensity=e?1.7+d*1.2:3.2,s.rim.color.setHex(e?d>.81&&f===2?0xffde8b:h[f]:8307967),s.rim.intensity=e?5.7:2.4;let n=1/(Math.tan(17.5*fo)*m),a=l?0:Math.sin(i*1.3)*.013;c.object.position.set(-r.bank*.38,-.433/m+a,-n),c.object.rotation.set(.35-r.throttle*.06,a+.67*r.bank,r.bank),c.update(i,r.throttle,r.boost),t.clearDepth(),t.render(o,u)}}return{draw:function(e,t,o,s,c){r.position.copy(e.position),r.quaternion.copy(e.rotation),r.fov=57+(c?0:e.boost*16),r.updateProjectionMatrix(),f.copy(r.quaternion).invert(),p.subVectors(e.position,d),i(r,p,t,e.boost,c),d.copy(e.position),a.forEach(e=>e(r,o,f)),g(n,r,e,o,s,c)},drawScene:g,resize:function(){let n=e.clientWidth,i=e.clientHeight;if(!n||!i)return;let a=Math.min(1.6,devicePixelRatio,Math.sqrt(225e4/(n*i)));t.setSize(Math.floor(n*a),Math.floor(i*a),!1),r.aspect=u.aspect=n/i,m=Math.min(.39,(r.aspect<.9?.375:.255)*r.aspect),u.updateProjectionMatrix()},camera:r}}function rs(e,t){this.x=e,this.y=t}rs.prototype={clone(){return new rs(this.x,this.y)},add(e){return this.clone()._add(e)},sub(e){return this.clone()._sub(e)},multByPoint(e){return this.clone()._multByPoint(e)},divByPoint(e){return this.clone()._divByPoint(e)},mult(e){return this.clone()._mult(e)},div(e){return this.clone()._div(e)},rotate(e){return this.clone()._rotate(e)},rotateAround(e,t){return this.clone()._rotateAround(e,t)},matMult(e){return this.clone()._matMult(e)},unit(){return this.clone()._unit()},perp(){return this.clone()._perp()},round(){return this.clone()._round()},mag(){return Math.sqrt(this.x*this.x+this.y*this.y)},equals(e){return this.x===e.x&&this.y===e.y},dist(e){return Math.sqrt(this.distSqr(e))},distSqr(e){let t=e.x-this.x,n=e.y-this.y;return t*t+n*n},angle(){return Math.atan2(this.y,this.x)},angleTo(e){return Math.atan2(this.y-e.y,this.x-e.x)},angleWith(e){return this.angleWithSep(e.x,e.y)},angleWithSep(e,t){return Math.atan2(this.x*t-this.y*e,this.x*e+this.y*t)},_matMult(e){let t=e[0]*this.x+e[1]*this.y,n=e[2]*this.x+e[3]*this.y;return this.x=t,this.y=n,this},_add(e){return this.x+=e.x,this.y+=e.y,this},_sub(e){return this.x-=e.x,this.y-=e.y,this},_mult(e){return this.x*=e,this.y*=e,this},_div(e){return this.x/=e,this.y/=e,this},_multByPoint(e){return this.x*=e.x,this.y*=e.y,this},_divByPoint(e){return this.x/=e.x,this.y/=e.y,this},_unit(){return this._div(this.mag()),this},_perp(){let e=this.y;return this.y=this.x,this.x=-e,this},_rotate(e){let t=Math.cos(e),n=Math.sin(e),r=t*this.x-n*this.y,i=n*this.x+t*this.y;return this.x=r,this.y=i,this},_rotateAround(e,t){let n=Math.cos(e),r=Math.sin(e),i=t.x+n*(this.x-t.x)-r*(this.y-t.y),a=t.y+r*(this.x-t.x)+n*(this.y-t.y);return this.x=i,this.y=a,this},_round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this},constructor:rs},rs.convert=function(e){if(e instanceof rs)return e;if(Array.isArray(e))return new rs(+e[0],+e[1]);if(e.x!==void 0&&e.y!==void 0)return new rs(+e.x,+e.y);throw Error(`Expected [x, y] or {x, y} point format`)};var is=class{constructor(e,t,n,r,i){this.properties={},this.extent=n,this.type=0,this.id=void 0,this._pbf=e,this._geometry=-1,this._keys=r,this._values=i,e.readFields(as,this,t)}loadGeometry(){let e=this._pbf;e.pos=this._geometry;let t=e.readVarint()+e.pos,n=[],r,i=1,a=0,o=0,s=0;for(;e.pos<t;){if(a<=0){let t=e.readVarint();i=t&7,a=t>>3}if(a--,i===1||i===2)o+=e.readSVarint(),s+=e.readSVarint(),i===1&&(r&&n.push(r),r=[]),r&&r.push(new rs(o,s));else if(i===7)r&&r.push(r[0].clone());else throw Error(`unknown command ${i}`)}return r&&n.push(r),n}bbox(){let e=this._pbf;e.pos=this._geometry;let t=e.readVarint()+e.pos,n=1,r=0,i=0,a=0,o=1/0,s=-1/0,c=1/0,l=-1/0;for(;e.pos<t;){if(r<=0){let t=e.readVarint();n=t&7,r=t>>3}if(r--,n===1||n===2)i+=e.readSVarint(),a+=e.readSVarint(),i<o&&(o=i),i>s&&(s=i),a<c&&(c=a),a>l&&(l=a);else if(n!==7)throw Error(`unknown command ${n}`)}return[o,c,s,l]}toGeoJSON(e,t,n){let r=this.extent*2**n,i=this.extent*e,a=this.extent*t,o=this.loadGeometry(),s;function c(e){return[(e.x+i)*360/r-180,360/Math.PI*Math.atan(Math.exp((1-(e.y+a)*2/r)*Math.PI))-90]}function l(e){return e.map(c)}if(this.type===1){let e=[];for(let t of o)e.push(t[0]);let t=l(e);s=e.length===1?{type:`Point`,coordinates:t[0]}:{type:`MultiPoint`,coordinates:t}}else if(this.type===2){let e=o.map(l);s=e.length===1?{type:`LineString`,coordinates:e[0]}:{type:`MultiLineString`,coordinates:e}}else if(this.type===3){let e=ss(o),t=[];for(let n of e)t.push(n.map(l));s=t.length===1?{type:`Polygon`,coordinates:t[0]}:{type:`MultiPolygon`,coordinates:t}}else throw Error(`unknown feature type`);let u={type:`Feature`,geometry:s,properties:this.properties};return this.id!=null&&(u.id=this.id),u}};is.types=[`Unknown`,`Point`,`LineString`,`Polygon`];function as(e,t,n){e===1?t.id=n.readVarint():e===2?os(n,t):e===3?t.type=n.readVarint():e===4&&(t._geometry=n.pos)}function os(e,t){let n=e.readVarint()+e.pos;for(;e.pos<n;){let n=t._keys[e.readVarint()],r=t._values[e.readVarint()];t.properties[n]=r}}function ss(e){let t=e.length;if(t<=1)return[e];let n=[],r,i;for(let a=0;a<t;a++){let t=cs(e[a]);t!==0&&(i===void 0&&(i=t<0),i===t<0?(r&&n.push(r),r=[e[a]]):r&&r.push(e[a]))}return r&&n.push(r),n}function cs(e){let t=0;for(let n=0,r=e.length,i=r-1,a,o;n<r;i=n++)a=e[n],o=e[i],t+=(o.x-a.x)*(a.y+o.y);return t}var ls=class{constructor(e,t){this.version=1,this.name=``,this.extent=4096,this.length=0,this._pbf=e,this._keys=[],this._values=[],this._features=[],e.readFields(us,this,t),this.length=this._features.length}feature(e){if(e<0||e>=this._features.length)throw Error(`feature index out of bounds`);this._pbf.pos=this._features[e];let t=this._pbf.readVarint()+this._pbf.pos;return new is(this._pbf,t,this.extent,this._keys,this._values)}};function us(e,t,n){e===15?t.version=n.readVarint():e===1?t.name=n.readString():e===5?t.extent=n.readVarint():e===2?t._features.push(n.pos):e===3?t._keys.push(n.readString()):e===4&&t._values.push(ds(n))}function ds(e){let t=null,n=e.readVarint()+e.pos;for(;e.pos<n;){let n=e.readVarint()>>3;t=n===1?e.readString():n===2?e.readFloat():n===3?e.readDouble():n===4?e.readVarint64():n===5?e.readVarint():n===6?e.readSVarint():n===7?e.readBoolean():null}if(t==null)throw Error(`unknown feature value`);return t}var fs=class{constructor(e,t){this.layers=e.readFields(ps,{},t)}};function ps(e,t,n){if(e===3){let e=new ls(n,n.readVarint()+n.pos);e.length&&(t[e.name]=e)}}var ms=4294967296,hs=1/ms,gs=12,_s=typeof TextDecoder>`u`?null:new TextDecoder(`utf-8`),ec=0,tc=1,nc=2,rc=5,ic=class{constructor(e=new Uint8Array(16)){this.buf=ArrayBuffer.isView(e)?e:new Uint8Array(e),this.dataView=new DataView(this.buf.buffer),this.pos=0,this.type=0,this.length=this.buf.length}readFields(e,t,n=this.length){for(;this.pos<n;){let n=this.readVarint(),r=n>>3,i=this.pos;this.type=n&7,e(r,t,this),this.pos===i&&this.skip(n)}return t}readMessage(e,t){return this.readFields(e,t,this.readVarint()+this.pos)}readFixed32(){let e=this.dataView.getUint32(this.pos,!0);return this.pos+=4,e}readSFixed32(){let e=this.dataView.getInt32(this.pos,!0);return this.pos+=4,e}readFixed64(){let e=this.dataView.getUint32(this.pos,!0)+this.dataView.getUint32(this.pos+4,!0)*ms;return this.pos+=8,e}readSFixed64(){let e=this.dataView.getUint32(this.pos,!0)+this.dataView.getInt32(this.pos+4,!0)*ms;return this.pos+=8,e}readFloat(){let e=this.dataView.getFloat32(this.pos,!0);return this.pos+=4,e}readDouble(){let e=this.dataView.getFloat64(this.pos,!0);return this.pos+=8,e}readVarint(e){let t=this.buf,n,r;return r=t[this.pos++],n=r&127,r<128||(r=t[this.pos++],n|=(r&127)<<7,r<128)||(r=t[this.pos++],n|=(r&127)<<14,r<128)||(r=t[this.pos++],n|=(r&127)<<21,r<128)?n:(r=t[this.pos],n|=(r&15)<<28,ac(n,e,this))}readVarint64(){return this.readVarint(!0)}readSVarint(){let e=this.readVarint();return e%2==1?(e+1)/-2:e/2}readBoolean(){return!!this.readVarint()}readString(){let e=this.readVarint()+this.pos,t=this.pos;return this.pos=e,e-t>=gs&&_s?_s.decode(this.buf.subarray(t,e)):tl(this.buf,t,e)}readBytes(){let e=this.readVarint()+this.pos,t=this.buf.subarray(this.pos,e);return this.pos=e,t}readPackedVarint(e=[],t){let n=this.readPackedEnd();for(;this.pos<n;)e.push(this.readVarint(t));return e}readPackedSVarint(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readSVarint());return e}readPackedBoolean(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readBoolean());return e}readPackedFloat(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readFloat());return e}readPackedDouble(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readDouble());return e}readPackedFixed32(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readFixed32());return e}readPackedSFixed32(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readSFixed32());return e}readPackedFixed64(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readFixed64());return e}readPackedSFixed64(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readSFixed64());return e}readPackedEnd(){return this.type===nc?this.readVarint()+this.pos:this.pos+1}skip(e){let t=e&7;if(t===ec)for(;this.buf[this.pos++]>127;);else if(t===nc)this.pos=this.readVarint()+this.pos;else if(t===rc)this.pos+=4;else if(t===tc)this.pos+=8;else throw Error(`Unimplemented type: ${t}`)}writeTag(e,t){this.writeVarint(e<<3|t)}realloc(e){let t=this.length||16;for(;t<this.pos+e;)t*=2;if(t!==this.length){let e=new Uint8Array(t);e.set(this.buf),this.buf=e,this.dataView=new DataView(e.buffer),this.length=t}}finish(){return this.length=this.pos,this.pos=0,this.buf.subarray(0,this.length)}writeFixed32(e){this.realloc(4),this.dataView.setInt32(this.pos,e,!0),this.pos+=4}writeSFixed32(e){this.realloc(4),this.dataView.setInt32(this.pos,e,!0),this.pos+=4}writeFixed64(e){this.realloc(8),this.dataView.setInt32(this.pos,e&-1,!0),this.dataView.setInt32(this.pos+4,Math.floor(e*hs),!0),this.pos+=8}writeSFixed64(e){this.realloc(8),this.dataView.setInt32(this.pos,e&-1,!0),this.dataView.setInt32(this.pos+4,Math.floor(e*hs),!0),this.pos+=8}writeVarint(e){(e=+e||0)>0xfffffff||e<0?oc(e,this):(this.realloc(4),this.buf[this.pos++]=e&127|(e>127?128:0),e<=127||(this.buf[this.pos++]=(e>>>=7)&127|(e>127?128:0),e<=127||(this.buf[this.pos++]=(e>>>=7)&127|(e>127?128:0),e<=127||(this.buf[this.pos++]=e>>>7&127))))}writeSVarint(e){this.writeVarint(e<0?-e*2-1:e*2)}writeBoolean(e){this.writeVarint(+e)}writeString(e){e=String(e),this.realloc(e.length*4),this.pos++;let t=this.pos;this.pos=nl(this.buf,e,this.pos);let n=this.pos-t;n>=128&&lc(t,n,this),this.pos=t-1,this.writeVarint(n),this.pos+=n}writeFloat(e){this.realloc(4),this.dataView.setFloat32(this.pos,e,!0),this.pos+=4}writeDouble(e){this.realloc(8),this.dataView.setFloat64(this.pos,e,!0),this.pos+=8}writeBytes(e){let t=e.length;this.writeVarint(t),this.realloc(t);for(let n=0;n<t;n++)this.buf[this.pos++]=e[n]}writeRawMessage(e,t){this.pos++;let n=this.pos;e(t,this);let r=this.pos-n;r>=128&&lc(n,r,this),this.pos=n-1,this.writeVarint(r),this.pos+=r}writeMessage(e,t,n){this.writeTag(e,nc),this.writeRawMessage(t,n)}writePackedVarint(e,t){t.length&&this.writeMessage(e,uc,t)}writePackedSVarint(e,t){t.length&&this.writeMessage(e,dc,t)}writePackedBoolean(e,t){t.length&&this.writeMessage(e,mc,t)}writePackedFloat(e,t){t.length&&this.writeMessage(e,fc,t)}writePackedDouble(e,t){t.length&&this.writeMessage(e,pc,t)}writePackedFixed32(e,t){t.length&&this.writeMessage(e,hc,t)}writePackedSFixed32(e,t){t.length&&this.writeMessage(e,gc,t)}writePackedFixed64(e,t){t.length&&this.writeMessage(e,_c,t)}writePackedSFixed64(e,t){t.length&&this.writeMessage(e,el,t)}writeBytesField(e,t){this.writeTag(e,nc),this.writeBytes(t)}writeFixed32Field(e,t){this.writeTag(e,rc),this.writeFixed32(t)}writeSFixed32Field(e,t){this.writeTag(e,rc),this.writeSFixed32(t)}writeFixed64Field(e,t){this.writeTag(e,tc),this.writeFixed64(t)}writeSFixed64Field(e,t){this.writeTag(e,tc),this.writeSFixed64(t)}writeVarintField(e,t){this.writeTag(e,ec),this.writeVarint(t)}writeSVarintField(e,t){this.writeTag(e,ec),this.writeSVarint(t)}writeStringField(e,t){this.writeTag(e,nc),this.writeString(t)}writeFloatField(e,t){this.writeTag(e,rc),this.writeFloat(t)}writeDoubleField(e,t){this.writeTag(e,tc),this.writeDouble(t)}writeBooleanField(e,t){this.writeVarintField(e,+t)}};function ac(e,t,n){let r=n.buf,i,a;if(a=r[n.pos++],i=(a&112)>>4,a<128||(a=r[n.pos++],i|=(a&127)<<3,a<128)||(a=r[n.pos++],i|=(a&127)<<10,a<128)||(a=r[n.pos++],i|=(a&127)<<17,a<128)||(a=r[n.pos++],i|=(a&127)<<24,a<128)||(a=r[n.pos++],i|=(a&1)<<31,a<128))return function(e,t,n){return n?t*4294967296+(e>>>0):(t>>>0)*4294967296+(e>>>0)}(e,i,t);throw Error(`Expected varint not more than 10 bytes`)}function oc(e,t){let n,r;if(e>=0?(n=e%4294967296|0,r=e/4294967296|0):(n=~(-e%4294967296),r=~(-e/4294967296),n^0xffffffff?n=n+1|0:(n=0,r=r+1|0)),e>=0x10000000000000000||e<-0x10000000000000000)throw Error(`Given varint doesn't fit into 10 bytes`);t.realloc(10),sc(n,r,t),cc(r,t)}function sc(e,t,n){n.buf[n.pos++]=e&127|128,e>>>=7,n.buf[n.pos++]=e&127|128,e>>>=7,n.buf[n.pos++]=e&127|128,e>>>=7,n.buf[n.pos++]=e&127|128,e>>>=7,n.buf[n.pos]=e&127}function cc(e,t){let n=(e&7)<<4;t.buf[t.pos++]|=n|((e>>>=3)?128:0),e&&(t.buf[t.pos++]=e&127|((e>>>=7)?128:0),e&&(t.buf[t.pos++]=e&127|((e>>>=7)?128:0),e&&(t.buf[t.pos++]=e&127|((e>>>=7)?128:0),e&&(t.buf[t.pos++]=e&127|((e>>>=7)?128:0),e&&(t.buf[t.pos++]=e&127)))))}function lc(e,t,n){let r=t<=16383?1:t<=2097151?2:t<=0xfffffff?3:Math.floor(Math.log(t)/(Math.LN2*7));n.realloc(r);for(let t=n.pos-1;t>=e;t--)n.buf[t+r]=n.buf[t]}function uc(e,t){for(let n=0;n<e.length;n++)t.writeVarint(e[n])}function dc(e,t){for(let n=0;n<e.length;n++)t.writeSVarint(e[n])}function fc(e,t){for(let n=0;n<e.length;n++)t.writeFloat(e[n])}function pc(e,t){for(let n=0;n<e.length;n++)t.writeDouble(e[n])}function mc(e,t){for(let n=0;n<e.length;n++)t.writeBoolean(e[n])}function hc(e,t){for(let n=0;n<e.length;n++)t.writeFixed32(e[n])}function gc(e,t){for(let n=0;n<e.length;n++)t.writeSFixed32(e[n])}function _c(e,t){for(let n=0;n<e.length;n++)t.writeFixed64(e[n])}function el(e,t){for(let n=0;n<e.length;n++)t.writeSFixed64(e[n])}function tl(e,t,n){let r=``,i=t;for(;i<n;){let t=e[i],a=null,o=t>239?4:t>223?3:t>191?2:1,s,c,l;if(i+o>n)break;o===1?t<128&&(a=t):o===2?((s=e[i+1])&192)==128&&(a=(t&31)<<6|s&63)<=127&&(a=null):o===3?(s=e[i+1],c=e[i+2],(s&192)==128&&(c&192)==128&&((a=(t&15)<<12|(s&63)<<6|c&63)<=2047||a>=55296&&a<=57343)&&(a=null)):o===4&&(s=e[i+1],c=e[i+2],l=e[i+3],(s&192)==128&&(c&192)==128&&(l&192)==128&&((a=(t&15)<<18|(s&63)<<12|(c&63)<<6|l&63)<=65535||a>=1114112)&&(a=null)),a===null?(a=65533,o=1):a>65535&&(a-=65536,r+=String.fromCharCode(a>>>10&1023|55296),a=56320|a&1023),r+=String.fromCharCode(a),i+=o}return r}function nl(e,t,n){for(let r=0,i,a;r<t.length;r++){if((i=t.charCodeAt(r))>55295&&i<57344){if(a){if(i<56320){e[n++]=239,e[n++]=191,e[n++]=189,a=i;continue}i=a-55296<<10|i-56320|65536,a=null}else{i>56319||r+1===t.length?(e[n++]=239,e[n++]=191,e[n++]=189):a=i;continue}}else a&&=(e[n++]=239,e[n++]=191,e[n++]=189,null);i<128?e[n++]=i:(i<2048?e[n++]=i>>6|192:(i<65536?e[n++]=i>>12|224:(e[n++]=i>>18|240,e[n++]=i>>12&63|128),e[n++]=i>>6&63|128),e[n++]=i&63|128)}return n}var rl=2*Math.PI,il=Math.PI/180,al=40075016.686,ol=2**14,sl=`https://tiles.openfreemap.org/planet`,cl,ll,ul;function dl(e,t){let n=al*Math.cos(e*il)/ol;return{x:(t+180)*ol/360,y:ol*(.5-Math.asinh(Math.tan(e*il))/rl),width:n}}var fl=e=>((e+180)%360+360)%360-180;function pl(e,t,n){let r=Math.hypot(t,n)/(al/rl);if(!r)return{lat:e.lat,lon:fl(e.lon)};let i=Math.atan2(t,-n),a=e.lat*il,o=Math.asin(Math.min(1,Math.max(-1,Math.sin(a)*Math.cos(r)+Math.cos(a)*Math.sin(r)*Math.cos(i)))),s=e.lon+Math.atan2(Math.sin(i)*Math.sin(r),Math.cos(a)*Math.cos(r)-Math.sin(a)*Math.cos(i)*Math.sin(r))/il;return{lat:o/il,lon:fl(s)}}function ml(e){let t=e.trim().match(/^([+-]?\d{1,2}(?:\.\d+)?)\s*°?\s*([NS]?)\s*[,;\s]\s*([+-]?\d{1,3}(?:\.\d+)?)\s*°?\s*([WE]?)$/i);if(!t)return;let n=(e,t)=>t?Math.abs(Number(e))*(/[SW]/i.test(t)?-1:1):Number(e),r=n(t[1],t[2]),i=n(t[3],t[4]);if(Math.abs(r)<=90&&Math.abs(i)<=180)return{lat:r,lon:i,name:`Pinned location`,kind:`pin`}}async function hl(e,t){let n=await fetch(e,{signal:t,referrerPolicy:`no-referrer`,credentials:`omit`});if(!n.ok)throw Error(`Map data unavailable`);return n}async function gl(e,t){let{features:n}=await(await hl(`https://photon.komoot.io/api/?`+new URLSearchParams({q:e,limit:9,lang:`en`}),t)).json();return n.flatMap(({properties:t,geometry:n})=>{let[r,i]=n.coordinates;if(!Number.isFinite(r)||!Number.isFinite(i)||Math.abs(r)>180||Math.abs(i)>90)return[];let a=[t.housenumber,t.street].filter(Boolean).join(` `);return[{name:t.name||a||t.city||e,kind:`place`,code:t.countrycode?.toUpperCase(),admin:[t.name&&a,t.city,t.state].filter(Boolean).join(`, `),lat:i,lon:r}]})}async function _l(e){let t=(await fetch(e)).body.pipeThrough(new DecompressionStream(`gzip`)),n=new Uint8Array(await new Response(t).arrayBuffer()),r=n.indexOf(10),i=JSON.parse(new TextDecoder().decode(n.subarray(0,r)));return e=>{if(!i[e])return;let[t,a]=i[e];return n.subarray(r+1+t,r+1+t+a)}}var eu=[[8332,6392],[9955,7779],[9614,6756]],tu=[[8296,5636],[4824,6157],[8186,5448],[10707,7006],[9608,6760],[15073,9831],[11743,6906],[14551,6452],[6225,9265],[8760,6088],[8298,5636],[4823,6159],[8761,6088],[6226,9263],[10709,7012],[11742,6905],[14549,6451]];async function nu(e,t){return eu.some(([n,r])=>Math.abs(n-e)<=1&&Math.abs(r-t)<=1)?(ul??=_l(`./atlas/extra.bin`).catch(()=>()=>null),(await ul)(e+`/`+t)):tu.some(([n,r])=>n===e&&r===t)?(ll??=_l(`./atlas/citytiles.bin`).catch(()=>()=>null),(await ll)(e+`/`+t)):null}async function ru(e){if(cl)return cl;let t=(await(await hl(sl,e)).json()).tiles[0];if(typeof t!=`string`||!t.startsWith(sl+`/`))throw Error(`No vector tiles`);return cl=t}async function iu(e,t){let n=window.orbitaOffline?null:await ru(t).catch(()=>null),r=[0,-1,1],i=[];for(let a of r)for(let o of r){let r=Math.floor(e.x)+a,s=Math.floor(e.y)+o,c=(r+ol)%ol;s<0||s>=ol||i.push((async()=>{let i;if(n){let e=n.replace(`{z}`,14).replace(`{x}`,c).replace(`{y}`,s);try{let n=await(await hl(e,t)).arrayBuffer();i=new fs(new ic(new Uint8Array(n))).layers}catch{}}if(!i||!Object.keys(i).length){let e=await nu(c,s);if(!e?.length)return null;i=new fs(new ic(e)).layers}return{x:(r-e.x)*e.width,z:(s-e.y)*e.width,size:e.width,layers:i,central:a===0&&o===0}})().catch(()=>null))}let a=(await Promise.all(i)).filter(Boolean);return a.some(e=>e.central)?a:[]}async function au(e,t){let n=e.x/4,r=e.y/4,i=Math.floor(n-.5),a=Math.floor(r-.5),o=new Map,s=[];for(let e=i;e<=i+1;e++)for(let n=a;n<=a+1;n++)s.push((async()=>{let r=await hl(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/`+(e+4096)%4096+`/`+n+`.png`,t),i=await createImageBitmap(await r.blob(),{colorSpaceConversion:`none`}),a=document.createElement(`canvas`);a.width=a.height=256;let s=a.getContext(`2d`);s.drawImage(i,0,0),i.close();let c=s.getImageData(0,0,256,256).data,l=new Float32Array(65536);for(let e=0;e<l.length;e++){let t=c[4*e]*256+c[4*e+1]+c[4*e+2]/256-32768;l[e]=t<0||t>8990?0:t}o.set(e+4096*n,l)})());if(await Promise.allSettled(s),!o.has(Math.floor(n)+4096*Math.floor(r)))return null;function c(e,t){return o.get((e>>8)+4096*(t>>8))?.[(e&255)+(t&255)*256]}let l=(t,i)=>{let a=n*256+64*t/e.width-.5,o=r*256+64*i/e.width-.5,s=Math.floor(a),l=Math.floor(o),u=a-s,d=o-l,f=c(s,l),p=c(s+1,l),m=c(s,l+1),h=c(s+1,l+1);return((1-u)*f+u*p)*(1-d)+((1-u)*m+u*h)*d};return Number.isFinite(l(0,0))?l:null}async function ou(e,t){if(Math.abs(e.lat)>85)return{tiles:[],dem:null};let n=dl(e.lat,e.lon),r=AbortSignal.timeout(5200),i=AbortSignal.any([r,t]),[a,o]=await Promise.all([iu(n,i).catch(()=>[]),window.orbitaOffline?null:au(n,i).catch(()=>null)]);if(t.aborted)throw new DOMException(`Trip canceled`,`AbortError`);return{tiles:a,dem:o,grid:n}}var{damp:su,clamp:cu}=a,lu=Math.PI/180;function uu(e,t,n=1){let r=n*Math.cos(e*lu);return new l(r*Math.sin(t*lu),n*Math.sin(e*lu),r*Math.cos(t*lu))}function du(e){let n=[];for(let{points:t}of e){let e;for(let[r,i]of t){let t=uu(i,r,1.0005);if(e){let r=Math.ceil(e.distanceTo(t)/.033),i=e;for(let a=1;a<=r;a++){let o=a===r?t:e.clone().lerp(t,a/r).setLength(1.0005);n.push(i.x,i.y,i.z,o.x,o.y,o.z),i=o}}e=t}}let r=new S;return r.setAttribute(`position`,new t(n,3)),r}function fu(e,t,n){let i=new O,a=new ne(37,1,.001,4800),o=new c,s=ho(i),u=new y(new x(1,224,144),new d({color:1260658}));u.rotation.y=-Math.PI/2,o.add(u);let f={sun:{value:new l(-.5,.52,.74).normalize()},tint:{value:new G(0xc6eaff)}},p=new y(new k(3,3),new R({uniforms:f,vertexShader:ce,fragmentShader:ae,transparent:!0,depthWrite:!1,defines:{EARTH:1}}));i.add(o,p),Promise.all([`day.jpg`,`water.png`,`night.jpg`,`clouds.jpg`,`normal.jpg`].map(e=>oe(`earth/`+e))).then(e=>{let[t,n,r,i,a]=e.map(e=>({value:e}));u.material.dispose(),u.material=new R({vertexShader:ce,uniforms:{...f,day:t,water:n,night:r,clouds:i,relief:a},fragmentShader:`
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
        }`})});let m,h,_,v=[],b=e.querySelector(`.atlas-globe`),C=e.querySelector(`.atlas-markers`),w=27,T=14,E=1,A=w,M=T,N=E,P,F,I=new Map,L=()=>{let[e,t]=I.values();return Math.max(1,Math.hypot(e.clientX-t.clientX,e.clientY-t.clientY))},z=new D,B=new j(new l,1);function V(t,r){let i=e.getBoundingClientRect();z.setFromCamera({x:2*(t-i.left)/i.width-1,y:1-2*(r-i.top)/i.height},a);let s=z.ray.intersectSphere(B,new l);s&&(o.worldToLocal(s),n({kind:`pin`,name:`Pinned location`,lat:Math.asin(cu(s.y,-1,1))/lu,lon:Math.atan2(s.x,s.z)/lu}))}function H(e){N=cu(N*e,.74,32)}b.onpointerdown=e=>{e.button===0&&(b.setPointerCapture(e.pointerId),I.set(e.pointerId,e),I.size>=2?(P=null,F=L()):(P={x:e.clientX,y:e.clientY,lat:w,lon:T,id:e.pointerId},A=w,M=T))},b.onpointermove=t=>{if(!I.has(t.pointerId))return;if(I.set(t.pointerId,t),I.size>=2){let e=L();H(e/F),F=e;return}if(P?.id!==t.pointerId)return;let n=t.clientX-P.x,r=t.clientY-P.y;Math.hypot(n,r)>5&&(P.moved=!0);let i=163/Math.min(e.clientHeight,e.clientWidth)/E;M=P.lon-n*i,A=cu(P.lat+r*i,-90,90)},b.onpointerup=e=>{I.delete(e.pointerId),P?.id===e.pointerId&&!P.moved&&V(e.clientX,e.clientY),P=null},b.onpointercancel=e=>{I.delete(e.pointerId),P=null},b.onwheel=e=>{e.preventDefault(),H(Math.exp(-e.deltaY*.0014))};let U=new l,W=new l;return{draw:function(n,r,c=0){let l=e.clientWidth,u=e.clientHeight;if(!l||!u)return;let d=u>565&&(l<=760||l<=u&&l<=920),f=l*(d?.5:u<=565?.71:.674),m=u*(d?.3:.485),h=d?Math.min(l*.402,u*.177):Math.min(l*.273,u*.359),g=r?1:1-Math.exp(-n*(P?24:6.5));c&&_&&(A=_.lat,M=_.lon),T+=fl(M-T)*g,w+=(A-w)*g,E=su(E,N,r?1e6:6,Math.max(n,.001));let y=h*E*(1+c**3*6),b=.5*u/Math.tan(a.fov*lu*.5),x=Math.sqrt(1+(b/y)**2),S=(l*.5-f)*(1-c),C=(u*.5-m)*(1-c);a.position.z=x,a.setViewOffset(l,u,S,C,l,u),o.rotation.set(w*lu,-T*lu,0,`XYZ`),p.scale.setScalar(x/Math.sqrt(x**2-1)),p.visible=E<1.75&&!c,s(a,W,n,0,!0),t.drawScene(i,a,null,0,!0,!0);let D=[];for(let e=0;e<v.length;e++){let{node:t,pos:n,width:r}=v[e];U.copy(n).applyQuaternion(o.quaternion);let i=U.z>1/x+2e-4;U.project(a);let s=(U.x+1)*l/2,c=(1-U.y)*u/2,f=l-(d?56:Math.max(76,l*.08)),p=d?10:l*(u<=565?.43:l<=1090?.37:.34),m=s+r>f;(s<p||s>f||c<60||c>(d?u*.499:u*.86)||e&&m&&s-r<p)&&(i=!1),e&&(D.length>(d?3:8)||D.some(e=>Math.abs(s-e.x)<(e.width+r)*.52&&Math.abs(c-e.y)<38))&&(i=!1),i&&(D.push({x:s,y:c,width:r}),t.style.transform=`translate(`+s.toFixed(1)+`px,`+c.toFixed(1)+`px)`,t.classList.toggle(`flip-label`,m)),t.hidden=!i}},focus:function(e,t){A=e.lat,M=e.lon,N=e.kind===`pin`?Math.max(t,N):t},magnify:H,reset:function(){A=27,M=14,N=1},select:function(e,t){if(_=e,h){h.geometry.dispose();let t=e.kind===`continent`?``:e.code;h.geometry=du(m.lines.filter(e=>e.code===t))}C.replaceChildren(),v=[e,...t.filter(t=>t!==e)].slice(0,55).map((e,t)=>{let r=document.createElement(`button`);r.className=`atlas-pin`+(t===0?` chosen`:``);let i=document.createElement(`span`);return i.textContent=e.name,r.append(i),r.onclick=()=>n(e),C.append(r),{node:r,pos:uu(e.lat,e.lon),width:Math.min(155,e.name.length*7+(t?24:45))}})},addBorders:function(e){m=e,o.add(new r(du(e.lines),new g({color:0xbcdaec,transparent:!0,opacity:.32,depthWrite:!1}))),h=new r(new S,new g({color:0xffd89d})),o.add(h)}}}var pu=[0xe1cfb8,0xe6dbc9,0xf0dec1,0xd8b89e,0xd4c7ba,0xc8c1b8,0xd6cbc1,0xd8b69b,0xc68870,0xcfa590],mu=[8627384,0xbcc8c9,9742002,8492961,0xbab8ac],hu=[9015706,9477285,7240070,0xa2a6a9,0x9f9b94,6714500,0xa19285,0xb7b1a5,8421505,0xc78361,0xb26b52],gu=[0xa7a7a3,0xbdbbb7,0xc4c3be,9673115,0xa6988b],_u=new G(0xb1b5b7);for(let e of[pu,mu,hu,gu])for(let t=0;t<e.length;t++)e[t]=new G(e[t]);var ed=(e,t)=>e[Math.floor(t*e.length)],td=(e,t,n)=>Math.max(t,Math.min(n,e));function nd(e,t){for(let n=0;n<e.length;n++){let r=e.feature(n),i=r.properties||{};if(r.type!==3||i.hide_3d===!0||i.hide_3d===`true`)continue;let a=r.extent||e.extent||4096,o;for(let e of r.loadGeometry()){let n=F.area(e);n&&(n>0?(o&&t(o,i,a),o=[e]):o&&o.push(e))}o&&t(o,i,a)}}function rd(e,t,n,r){let i=[],a=e[e.length-1];for(let o of e){let e=(a[t]-n)*r,s=(o[t]-n)*r;if(e*s<0){let r=a.clone().lerp(o,e/(e-s));r[t]=n,i.push(r)}s>=0&&i.push(o),a=o}return i}function id(e,t,n,r){let i=[],a=!1,o=!1,c=!1,l=!1;for(let t=0;t<e.length;t++){let r=e[t],u=e[(t+1)%e.length];(r.x!==u.x||r.y!==u.y)&&(r.x<0&&(a=!0),r.x>n&&(o=!0),r.y<0&&(c=!0),r.y>n&&(l=!0),i.push(new s(r.x,r.y)))}a&&(i=rd(i,`x`,0,1)),o&&(i=rd(i,`x`,n,-1)),c&&(i=rd(i,`y`,0,1)),l&&(i=rd(i,`y`,n,-1));for(let e of i)e.set(e.x*r+t.x,e.y*r+t.z);return i}function ad(e,t){for(let n of t){let t=!1,r=e[e.length-1];for(let i of e){let e=i.x-r.x,a=i.y-r.y,o=n.x-r.x,s=n.z-r.y,c=td((e*o+a*s)/(e*e+a*a||1),0,1);if((o-e*c)**2+(s-a*c)**2<n.radius**2)return!0;r.y>n.z!=i.y>n.z&&o<e*s/a&&(t=!t),r=i}if(t)return!0}return!1}function od(){return{positions:[],normals:[],colors:[],uv:[],detail:[],indices:[],shade:[],opacity:[],shadowIndices:[]}}function sd(e,t,n,r,i,a,o,s,c,l,u,d,f){e.positions.push(t,n,r),e.normals.push(Math.round(i*127),Math.round(a*127),Math.round(o*127)),e.colors.push(Math.round(s.r*255*c),Math.round(s.g*255*c),Math.round(s.b*255*c)),e.uv.push(l,u),e.detail.push(d,f)}function cd(e,t,n,r,i){e.shade.push(t,n,r),e.opacity.push(255,255,255,i)}function ld(e,n,r,i){if(!e.indices.length)return;let a=new S;a.setAttribute(`position`,new t(e.positions,3)),a.setAttribute(`normal`,new f(e.normals,3,!0)),a.setAttribute(`color`,new m(e.colors,3,!0)),a.setAttribute(`uv`,new t(e.uv,2)),a.setAttribute(`detail`,new m(e.detail,2,!0)),a.setIndex(e.indices);let o=new y(a,r);if(o.name=`City blocks`,n.add(o),!e.shadowIndices.length)return;let s=new S;s.setAttribute(`position`,new t(e.shade,3)),s.setAttribute(`color`,new m(e.opacity,4,!0)),s.setIndex(e.shadowIndices);let c=new y(s,i);c.name=`Street shadows`,c.renderOrder=-1,n.add(c)}function ud(e,t,n,r,i,a,o){let[s,c,l,u]=[0,1,2,3].map(e=>t[(n+e)%4]),d=s.clone().lerp(u,.5),f=c.clone().lerp(l,.5),p=Math.min(.45,.44*u.distanceTo(s)/s.distanceTo(c)),m=d.clone().lerp(f,p),h=f.clone().lerp(d,p),g=(t,n,s,c)=>{let l=n.x-t.x,u=n.y-t.y,d=Math.hypot(l,u),f=l/d,p=u/d,m=(s.y-t.y)*f-(s.x-t.x)*p,h=Math.hypot(i,m),g=p*i/h,_=m/h,v=-f*i/h,y=e.positions.length/3;sd(e,t.x,r,t.y,g,_,v,a,.84,0,0,255,o),sd(e,n.x,r,n.y,g,_,v,a,.84,d,0,255,o);for(let n of c?[s,c]:[s])sd(e,n.x,r+i,n.y,g,_,v,a,1,(n.x-t.x)*f+(n.y-t.y)*p,h,255,o);e.indices.push(y,y+2,y+1),c&&e.indices.push(y,y+3,y+2)};g(s,c,h,m),g(c,l,h),g(l,u,m,h),g(u,s,m)}function dd(e,t,n,r,i,a,o,c){let l=i*.23,u=i*.15,d=e.positions.length/3,f=[];for(let[i,d]of[[-l,-u],[l,-u],[l,u],[-l,u]]){let l=t.x+n*i-r*d,u=t.y+r*i+n*d;sd(e,l,a+o,u,0,1,0,_u,1,i,d,192,c),f.push(new s(l,u))}e.indices.push(d,d+2,d+1,d,d+3,d+2);for(let t=0;t<4;t++){let n=f[t],r=f[(t+1)%4],i=n.distanceTo(r),s=(r.y-n.y)/i,l=(n.x-r.x)/i,u=e.positions.length/3;sd(e,n.x,a,n.y,s,0,l,_u,.48,0,1,192,c),sd(e,n.x,a+o,n.y,s,0,l,_u,.84,0,0,192,c),sd(e,r.x,a+o,r.y,s,0,l,_u,.84,1,0,192,c),sd(e,r.x,a,r.y,s,0,l,_u,.48,1,1,192,c),e.indices.push(u,u+1,u+2,u,u+2,u+3)}}function fd(e,t,n,r,i,a,o,c,l,u,d){let f=d,p=()=>(f=Math.imul(f,1664525)+0x3c6ef35f>>>0)/4294967296,m=Math.floor(p()*256),h=t[0],g=u>0,_=F.triangulateShape(h,t.slice(1));if(!_.length)return!1;let v=0,y=0;for(let e=0;e<h.length;e++){let t=h[e].distanceTo(h[(e+1)%h.length]);t>v&&(v=t,y=e)}let b=h[y],x=h[(y+1)%h.length],S=(x.x-b.x)/v,C=(x.y-b.y)/v,w=o/v,T=l>46||l>29&&o>540&&p()<.45,E=ed(T?mu:pu,p()),D=/^#([0-9a-f]{6}|[0-9a-f]{3})$/i.test(n.colour)?new G(n.colour).lerp(E,.21):E,O=ed(T||o>850?gu:hu,p()),k=T?1.85+p()*.9:2.8+p()*.9,A=h.length===4&&t.length===1&&w>3&&Math.abs(h[(y+2)%4].distanceTo(h[(y+3)%4])-v)<v*.22&&Math.abs(b.distanceTo(h[(y+3)%4])-w)<w*.18&&Math.abs(x.distanceTo(h[(y+2)%4])-w)<w*.18,j=A&&!g&&!T&&l>=4&&l<=32&&o<620&&c<1730&&p()<.73?Math.min(w*.33,l*.32,3.8):0,M=r(i,a),N=M+l,P=N-j,I=Math.max(1,Math.round((l-u-j)/(T?3.65:3.24))),L=c<1760||l>35&&c<2250,R=L&&!g&&c<960,z=Math.min(l,u+145),B=R?3:2,V=e.shade.length/3,H=e.positions.length/3,U=l-u,W=c<1550||v>32;if(j)ud(e,h,y,P,j,O,m);else{for(let n of t)for(let t of n){let n=(t.x-i)*S+(t.y-a)*C,r=(t.y-a)*S-(t.x-i)*C;sd(e,t.x,N,t.y,0,1,0,O,1,n,r,255,m)}for(let[t,n,r]of _)e.indices.push(H+t,H+r,H+n)}for(let n of t){let t=e.shade.length/3,i=W?r(n[0].x,n[0].y):M;for(let a=0;a<n.length;a++){let o=n[a],s=n[(a+1)%n.length],c=o.x,d=o.y,f=o.distanceTo(s),p=(s.y-d)/f,h=(c-s.x)/f,_=i;i=W?r(s.x,s.y):M;let v=g?M+u:Math.min(_,i,M)-1.8,y=Math.max(1,Math.round(f/k)),b=f<1.7||U<2.6?192:T?115:0,x=(P-v)*I/(l-u-j),S=e.positions.length/3,C=g?.75:.47;if(sd(e,c,v,d,p,0,h,D,C,0,x,b,m),sd(e,c,P,d,p,0,h,D,1,0,0,b,m),sd(e,s.x,P,s.y,p,0,h,D,1,y,0,b,m),sd(e,s.x,v,s.y,p,0,h,D,C,y,x,b,m),e.indices.push(S,S+1,S+2,S,S+2,S+3),!L)continue;let w=t+(a+1)%n.length*B,E=t+a*B,O=c+z*.968,A=d+z*.935,N=c+u*.968,F=d+u*.935;if(cd(e,N,(g?r(N,F):_)+.22,F,72),cd(e,O,r(O,A)+.22,A,51),p*.968+h*.935>0&&e.shadowIndices.push(E,w,w+1,E,w+1,E+1),R){let t=n[(a+n.length-1)%n.length],i=t.distanceTo(o),s=c+1.17*(p+(d-t.y)/i),l=d+1.17*(h+(t.x-c)/i);cd(e,s,r(s,l)+.23,l,0),e.shadowIndices.push(E,w,w+2,E,w+2,E+2)}}}if(L)for(let[t,n,r]of _)e.shadowIndices.push(V+t*B+1,V+r*B+1,V+n*B+1);return A&&!j&&o>135&&c<1500&&U>4&&p()<.77&&dd(e,new s(i,a),S,C,Math.min(w,19),N,T?2.9:1.32,m),!0}function pd(e,t,n,r=[]){let i=function(){let e=new ee({vertexColors:!0});return e.onBeforeCompile=e=>{e.vertexShader=`attribute vec2 detail;
varying vec4 block;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
block=vec4(uv,detail);`),e.fragmentShader=`varying vec4 block;
`+e.fragmentShader.replace(`#include <color_fragment>`,`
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
    `)},e}(),a=new d({color:1385267,transparent:!0,vertexColors:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),o=new c;o.name=`OpenFreeMap buildings`;let s=(e,t)=>{let r=n(e,t);return Number.isFinite(r)?r:0},l=0,u=0,f=e=>Math.hypot(e.x+e.size*.5,e.z+e.size*.5);for(let e of t.slice().sort((e,t)=>f(e)-f(t))){let t=e.layers?.building;if(!t)continue;let n=new Map;nd(t,(t,c,d)=>{let f=e.size/d,p=id(t[0],e,d,f);if(p.length<3)return;let m=1/0,h=-1/0,g=1/0,_=-1/0;for(let e of p)m=Math.min(m,e.x),h=Math.max(h,e.x),g=Math.min(g,e.y),_=Math.max(_,e.y);let v=(m+h)*.5,y=(g+_)*.5,b=Math.hypot(v,y),x=F.area(p);if(x<6||b>3450)return;let S=Math.imul(Math.round(v*10),73856093)^Math.imul(Math.round(y*10),19349663),C=td(+c.render_min_height||+c.min_height||0,0,1e3),w=td(+c.render_height||+c.height||c[`building:levels`]*3.1||C+3.3*(1+(S>>>0)%(x>220?7:4)),0,1e3);if(w<=C||w<1.35||b>2560&&w<60||b>1950&&w<24&&x<860||b>1450&&w<12&&x<225||b>870&&w<5&&x<70||b>1700&&u>42e4&&w<52||b>950&&u>68e4&&w<30||ad(p,r))return;let T=[p];for(let n=1;n<t.length;n++){let r=id(t[n],e,d,f);r.length>=3&&F.area(r)<-.3&&T.push(r)}let E=+(v>e.x+e.size*.5)+(y>e.z+e.size*.5?2:0),D=n.get(E);(!D||D.positions.length>177e3)&&(D&&ld(D,o,i,a),D=od(),n.set(E,D));let O=D.positions.length;fd(D,T,c,s,v,y,x,b,w,C,S)&&(l++,u+=(D.positions.length-O)/3)});for(let e of n.values())ld(e,o,i,a)}return l?e.add(o):(i.dispose(),a.dispose()),l}var md={city:0xa8a391,industry:9736068,yard:0xb6ad96,park:7571784,meadow:9544542,pasture:0x9f9c5e,field:0xb29e65,grain:0xc0ab76,orchard:7702084,grass:8558415,scrub:6913091,wood:3891259,marsh:6388832,stone:0x9f9482,snow:0xd4d8ce,sand:0xd6bd8e,court:5801577,clay:0xa57459,paving:0xbdb5a3,apron:9276548,river:3172213,lake:2911360,ocean:1856108},hd={residential:`city`,commercial:`city`,retail:`city`,industrial:`industry`,railway:`industry`,quarry:`stone`,construction:`yard`,school:`yard`,kindergarten:`yard`,university:`yard`,college:`yard`,hospital:`yard`,park:`park`,recreation_ground:`park`,cemetery:`park`,garden:`park`,zoo:`park`,national_park:`park`,nature_reserve:`park`,conservation:`park`,grass:`grass`,meadow:`meadow`,grassland:`meadow`,golf_course:`grass`,scrub:`scrub`,heath:`scrub`,wood:`wood`,forest:`wood`,wetland:`marsh`,sand:`sand`,beach:`sand`,dune:`sand`,rock:`stone`,bare_rock:`stone`,scree:`stone`,glacier:`snow`,ice:`snow`,orchard:`orchard`,vineyard:`orchard`,farmland:`field`,farm:`field`,pitch:`court`,track:`clay`,playground:`clay`,parking:`apron`,aerodrome:`apron`,bus_station:`apron`,garages:`apron`};function gd(e){let t=new Map,n=382134,r=Float32Array.from({length:65536},()=>(n=n*16807%0x7fffffff)/0x7fffffff-.5),i=(e,t)=>r[(t&255)*256+(e&255)];function a(e,t,n){let r=e%n/n,a=t%n/n;return e-=e%n,t-=t%n,((1-r)*i(e,t)+r*i(e+n,t))*(1-a)+((1-r)*i(e,t+n)+r*i(e+n,t+n))*a}let o=r.map((e,t)=>{let n=t%256,r=t>>8;return 22*e+18*a(n,r,4)+16*a(n,r,32)});return n=>{if(t.has(n))return t.get(n);let r=md[n],i=typeof OffscreenCanvas==`function`?new OffscreenCanvas(256,256):document.createElement(`canvas`);i.width=i.height=256;let s=i.getContext(`2d`),c=s.createImageData(256,256),l=n===`lake`||n===`river`||n===`ocean`,u=n===`wood`||n===`scrub`,d=n===`orchard`||n===`field`||n===`grain`;for(let e=0;e<o.length;e++){let t=e%256,n=e>>8,i=o[e];l&&(i=a(t,n*6,16)*13+i*.28),u&&(i=a(t,n,2)*65+i*.96),d&&(i+=t+n&3?2:-10);let s=e*4;c.data[s]=(r>>16)+i,c.data[s+1]=(r>>8&255)+i,c.data[s+2]=(r&255)+i,c.data[s+3]=255}s.putImageData(c,0,0);let f=e.createPattern(i,`repeat`);return t.set(n,f),f}}var _d={track:[4,4],service:[5,4.5],minor:[7.6,6],tertiary:[9,7],secondary:[11.5,8],primary:[14,10],trunk:[16,11],motorway:[21,13]};function ef(e,t,n,r,i){let{x:a,z:o,size:s,layers:c}=t,l=a*n+e.canvas.width/2,u=o*n+e.canvas.height/2,d=new Map,f=0;function p(e,t,r=!1){let a=s*n/e.extent,o=d.get(t);for(let n of e.loadGeometry())if(!(n.length<2)){if(r){let e=1/0,t=1/0,r=-1/0,o=-1/0;for(let i of n)e=Math.min(e,i.x),t=Math.min(t,i.y),r=Math.max(r,i.x),o=Math.max(o,i.y);if(l+r*a<i.left||u+o*a<i.top||l+e*a>i.right||u+t*a>i.bottom)continue;f++}o||d.set(t,o=new Path2D),o.moveTo(l+n[0].x*a,u+n[0].y*a);for(let e=1;e<n.length;e++)o.lineTo(l+n[e].x*a,u+n[e].y*a);e.type===3&&o.closePath()}}for(let e of[`park`,`landuse`,`landcover`,`waterway`,`water`,`aeroway`,`transportation`]){let t=c[e];if(t)for(let n=0;n<t.length;n++){let r=t.feature(n),i=r.properties,a=i.class,o=i.subclass;if(!(r.type<2||i.brunnel===`tunnel`||i.indoor===1||i.level<0)){if(e===`transportation`){if(i.layer<0||o===`corridor`||o===`subway`&&!(i.layer>0))continue;let e=i.brunnel===`bridge`||i.layer>0,t=e?`over:`:`ground:`;r.type===3?p(r,a===`bridge`?`deck`:a===`pier`?`pier`:`paving`):a===`rail`||a===`transit`?p(r,t+`rail`):a===`pier`?p(r,`jetty`):a===`path`?p(r,e?`footbridge`:o===`pedestrian`?`plaza`:`trail`):Object.hasOwn(_d,a)&&p(r,t+(i.surface===`unpaved`?`track`:i.ramp?`service`:a)+ +!!i.oneway,!0)}else if(e===`aeroway`)r.type===3?p(r,`apron`):(a===`runway`||a===`taxiway`)&&p(r,a);else if(e===`water`)p(r,a===`ocean`?`ocean`:a===`river`||a===`canal`?`river`:`lake`);else if(e===`waterway`)p(r,a===`river`||a===`canal`?`channel`:`stream`);else if(r.type===3){let e=hd[o]||hd[a];e===`field`&&(e=[`pasture`,`field`,`grain`][Math.abs(r.id||0)%3]),e&&p(r,e)}}}}function m(t,n){d.has(t)&&(e.fillStyle=n||r(t),e.fill(d.get(t)))}function h(t,r,i,a){d.has(t)&&(e.strokeStyle=r,e.lineWidth=i*n,a&&(e.lineCap=`butt`,e.setLineDash(a.map(e=>e*n))),e.stroke(d.get(t)),a&&(e.setLineDash([]),e.lineCap=`round`))}for(let e of Object.keys(md))e!==`river`&&e!==`lake`&&e!==`ocean`&&m(e);h(`plaza`,`#bdb6a2`,5),h(`trail`,`#b9b09a`,2.5),h(`stream`,`#47797c`,3),h(`channel`,`#306775`,9);for(let e of[`river`,`lake`,`ocean`])h(e,`#635f4d`,4),m(e),h(e,`#84b8ac55`,10),h(e,`#c2ccb175`,2);m(`pier`,`#95866d`),h(`jetty`,`#9e9682`,5),h(`taxiway`,`#62645f`,19),h(`taxiway`,`#e8c974`,.7),h(`runway`,`#aaa591`,49),h(`runway`,`#505254`,44),h(`runway`,`#eeeee4`,1.8,[27,18]);for(let e of[`ground:`,`over:`]){e===`over:`&&(h(`deck`,`#34393888`,5),m(`deck`,`#aca897`),h(`footbridge`,`#494a40`,5),h(`footbridge`,`#c8bda7`,3.5));let t=[];for(let[n,r]of Object.entries(_d))for(let i=0;i<2;i++){let a=e+n+i;if(!d.has(a))continue;let o=r[i];e===`over:`&&h(a,`#26333399`,o+6),h(a,n===`track`?`#73684b`:`#c6bead`,o+3),h(a,`#343b3c`,o+1),t.push({key:a,kind:n,width:o})}for(let{key:e,kind:n,width:r}of t)h(e,n===`track`?`#ac9470`:r<8?`#656665`:`#515457`,r);for(let{key:e,width:n}of t)n>=8&&h(e,`#e1dac3`,.85,[5,7]);let n=e+`rail`;h(n,`#574f43`,5),h(n,`#aaa392`,2.8),h(n,`#564f47`,1.6),h(n,`#776858`,4,[1,3])}return f}function tf(e,t,n){if(!t.length)return 0;let r=e.getContext(`2d`),i=e.width/n,a=gd(r),o=0;r.save(),r.setTransform(1,0,0,1,0,0),r.lineJoin=r.lineCap=`round`;for(let s of t){let{x:t,z:c,size:l}=s,u=Math.max(0,Math.round((t+n/2)*i)),d=Math.max(0,Math.round((c+n/2)*i)),f=Math.min(e.width,Math.round((t+l+n/2)*i)),p=Math.min(e.height,Math.round((c+l+n/2)*i));f<=u||p<=d||(r.save(),r.beginPath(),r.rect(u,d,f-u,p-d),r.clip(),o+=ef(r,s,i,a,{left:u,top:d,right:f,bottom:p}),r.restore())}return r.restore(),o}var nf=`#edf0f3`,rf=`#89cff8`,af={reserve:`#dceedd`,business:`#f5eee3`,industrial:`#e7e7ee`,education:`#f3ede0`,hospital:`#f9e5e7`,field:`#e5efd6`,sand:`#faedce`,rock:`#e2e2e1`,park:`#bdedce`,grass:`#ccefd2`,forest:`#a4dfbe`,wetland:`#b2e5da`,pitch:`#a6dfc9`,track:`#f2d7c6`,square:`#f6f6f5`,apron:`#dde4ee`},of={national_park:`reserve`,nature_reserve:`reserve`,conservation:`reserve`,commercial:`business`,retail:`business`,industrial:`industrial`,military:`industrial`,railway:`industrial`,school:`education`,kindergarten:`education`,university:`education`,college:`education`,library:`education`,hospital:`hospital`,farmland:`field`,orchard:`field`,sand:`sand`,beach:`sand`,rock:`rock`,bare_rock:`rock`,scree:`rock`,park:`park`,cemetery:`park`,garden:`park`,recreation_ground:`park`,theme_park:`park`,golf_course:`park`,zoo:`park`,village_green:`park`,grass:`grass`,meadow:`grass`,wood:`forest`,forest:`forest`,scrub:`forest`,wetland:`wetland`,stadium:`pitch`,pitch:`pitch`,track:`track`,playground:`track`,parking:`apron`,garages:`apron`,bus_station:`apron`,aerodrome:`apron`},sf={track:[3.2,1.5,`#fffdf9`,`#d3d5d2`],service:[4.8,2.1,`#ffffff`,`#d3d9df`],minor:[8.5,3.3,`#ffffff`,`#c2cbd4`],tertiary:[10.5,4.1,`#ffffff`,`#bcc6d0`],secondary:[13,5,`#fff8dc`,`#d4c9ae`],primary:[16,6,`#ffdf86`,`#e6b352`],trunk:[18,6.6,`#ffd46b`,`#e8a449`],motorway:[21,7.1,`#ffc75d`,`#e79c44`]};function cf(e,t){let n=t.properties,r=n.class,i=n.subclass;if(t.type<2||n.indoor===1||n.level<0||i===`corridor`)return;let a=n.brunnel===`tunnel`||n.layer<0,o=n.brunnel===`bridge`||n.layer>0;if(e===`transportation`){if(a)return r===`motorway`||r===`trunk`||r===`primary`?`tunnel`:null;if(t.type===3)return r===`bridge`?`deck`:r===`pier`?`pier`:`square`;let e=o?`up:`:`at:`;if(r===`rail`||r===`transit`)return i!==`subway`||o?e+`rail`:null;if(r===`ferry`)return`ferry`;if(r===`pier`)return`jetty`;if(r===`path`)return o?`footbridge`:i===`pedestrian`?`walk`:`path`;if(Object.hasOwn(sf,r)){let t=n.ramp||n.oneway;return e+r+(t?`1`:`0`)}}else if(!a){if(e===`building`)return t.type===3&&!n.hide_3d?`building`:null;if(e===`water`)return`water`;if(e===`waterway`)return r===`river`||r===`canal`?`channel`:`stream`;if(e===`aeroway`)return t.type===3?`apron`:r===`runway`||r===`taxiway`?r:null;if(t.type===3)return of[i]||of[r]}}function lf(e,t,n,r){let i=new Map;for(let a of[`park`,`landuse`,`landcover`,`aeroway`,`waterway`,`water`,`building`,`transportation`]){let o=e.layers[a];if(o)for(let e=0;e<o.length;e++){let s=o.feature(e),c=cf(a,s);if(!c)continue;let l=i.get(c);l||(l=new Path2D,i.set(c,l));let u=r/(s.extent||o.extent||4096);for(let e of s.loadGeometry())if(!(e.length<2)){l.moveTo(t+u*e[0].x,n+u*e[0].y);for(let r=1;r<e.length;r++)l.lineTo(t+u*e[r].x,n+u*e[r].y);s.type===3&&l.closePath()}}}return i}function uf(e,t,n){function r(n,r){let i=t.get(n);i&&(e.fillStyle=r,e.fill(i))}function i(n,r,i,a){let o=t.get(n);o&&(e.strokeStyle=r,e.lineWidth=i,a&&(e.lineCap=`butt`,e.setLineDash(a)),e.stroke(o),a&&(e.lineCap=`round`,e.setLineDash([])))}for(let[e,t]of Object.entries(af))r(e,t);i(`taxiway`,`#c0ccd8`,Math.max(5,n*15)),i(`runway`,`#b1bfce`,Math.max(10,n*40)),i(`runway`,`#ffffff`,1.3,[9,6]),i(`stream`,rf,Math.max(1.5,n*3.5)),i(`channel`,rf,Math.max(3.5,n*9)),i(`water`,`#70bfe9`,1.6),r(`water`,rf),i(`ferry`,`#449ed6`,1.6,[6,4]),r(`pier`,nf),i(`jetty`,nf,Math.max(2.5,n*5)),r(`building`,`#d6dce2`),i(`path`,`#ffffff`,Math.max(1,n*2.1)),i(`walk`,`#fffdfa`,Math.max(1.9,n*4.3)),i(`tunnel`,`#dfc68e`,Math.max(2.7,n*6),[6,4]);for(let e of[`at:`,`up:`]){let a=e===`up:`;a&&(i(`deck`,`#aebfc9`,2),r(`deck`,`#e5eaee`),i(`footbridge`,`#aec1cf`,Math.max(3,n*6)),i(`footbridge`,`#ffffff`,Math.max(1.5,n*3.3)));let o=[];for(let[r,[s,c,l,u]]of Object.entries(sf))for(let d=0;d<=1;d++){let f=e+r+d;if(!t.has(f))continue;let p=Math.max(c,s*n)*(d?.74:1),m=Math.max(1.3,Math.min(2.4,p*.28));a&&i(f,`#acbdc9`,p+m+1.5),i(f,u,p+m),o.push([f,l,p])}for(let[e,t,n]of o)i(e,t,n);i(e+`rail`,`#a7b0bf`,Math.max(2,n*4.2)),i(e+`rail`,`#fafbfc`,Math.max(1,n*2.1),[5,4])}}function df(e,t,n,r=0,i=0){if(!t.length||!(n>0))return;let a=e.canvas.width,o=e.canvas.height,s=a/n;e.save(),e.setTransform(1,0,0,1,0,0),e.globalAlpha=1,e.globalCompositeOperation=`source-over`,e.lineCap=e.lineJoin=`round`,e.setLineDash([]);for(let n of t){let t=a*.5+(n.x-r)*s,c=o*.5+(n.z-i)*s,l=n.size*s,u=Math.max(0,Math.round(t)),d=Math.max(0,Math.round(c)),f=Math.min(a,Math.round(t+l)),p=Math.min(o,Math.round(c+l));if(u>=f||d>=p)continue;let m=lf(n,t,c,l);e.save();let h=new Path2D;h.rect(u,d,f-u,p-d),e.clip(h),e.fillStyle=nf,e.fillRect(u,d,f-u,p-d),uf(e,m,s),e.restore()}e.restore()}var ff=new Map;function pf(e,t,n){for(let r of n.split(` `))ff.set(r,{kind:e,priority:t})}pf(`sight`,85,`castle monument museum aquarium zoo theme_park`),pf(`sight`,78,`attraction stadium theatre viewpoint ruins historic_site`),pf(`sight`,63,`art_gallery place_of_worship cinema`),pf(`sight`,46,`artwork art`),pf(`transit`,79,`railway station subway bus_station ferry_terminal airport`),pf(`transit`,65,`tram_stop harbor aerialway`),pf(`transit`,43,`bus bus_stop`),pf(`park`,74,`park garden national_park nature_reserve`),pf(`park`,48,`playground dog_park water_park`),pf(`food`,42,`restaurant cafe bakery bar fast_food ice_cream beer pub`),pf(`health`,70,`hospital`),pf(`health`,46,`clinic pharmacy doctors dentist veterinary`),pf(`shop`,59,`mall department_store marketplace supermarket`),pf(`shop`,38,`shop grocery clothing_store alcohol_shop books butcher`),pf(`other`,66,`town_hall university college library`),pf(`other`,50,`school lodging police sports_centre bank post fire_station`),pf(`other`,36,`fuel bicycle_rental parking`);var mf={motorway:77,trunk:76,primary:74,secondary:69,tertiary:62,minor:54,service:39,path:32,track:32},hf={city:92,town:89,village:85,suburb:82,quarter:77,neighbourhood:70};function gf(e,t){for(let n of[e[`name:en`],e.name_en,e.name,e.name_int,e[`name:latin`],e[`name:nonlatin`],t&&e.ref]){if(typeof n!=`string`)continue;let e=n.replace(/\s+/gu,` `).trim();if(/\p{L}/u.test(e)||t&&/\p{N}/u.test(e))return e}}function _f(e){let t=0;for(let n=1;n<e.length;n++)t+=Math.hypot(e[n].x-e[n-1].x,e[n].y-e[n-1].y);let n=t/2;for(let r=1;r<e.length;r++){let i=e[r-1],a=e[r].x-i.x,o=e[r].y-i.y,s=Math.hypot(a,o);if(s&&n<=s)return{x:i.x+a*n/s,y:i.y+o*n/s,angle:Math.atan2(o,a),length:t};n-=s}}function ep(e,t){let n=t.class;if(e===`poi`)return t.indoor===1||t.level>0?void 0:ff.get(t.subclass)||ff.get(n);if(e===`place`)return{kind:`area`,priority:hf[n]??65};if(e===`water_name`)return{kind:`area`,priority:60};if(e===`mountain_peak`)return{kind:`sight`,priority:70};if(e===`aerodrome_label`)return{kind:`transit`,priority:85};if(e===`park`)return/historic|monument/i.test(n)?{kind:`sight`,priority:74}:{kind:`park`,priority:71};if(!(t.subclass===`corridor`||t.indoor===1||t.layer<0||t.brunnel===`tunnel`)&&Object.hasOwn(mf,n))return{kind:`road`,priority:mf[n]}}var tp=[`place`,`poi`,`transportation_name`,`park`,`water_name`,`mountain_peak`,`aerodrome_label`],np={landmark:8,area:36,sight:68,transit:42,road:160,park:36,food:58,health:22,shop:36,other:30},rp=(e,t)=>t.score-e.score;function ip(e){let t=new Map,n=new Map,r=[];for(let i of e.sort(rp)){let{name:e,x:a,z:o,kind:s}=i.label,c=[e];i.local&&i.local!==e&&c.push(i.local);let l=c.map(e=>{let n=e.normalize(`NFKC`).toLowerCase().replace(/[\p{P}\s]/gu,``);return t.has(n)||t.set(n,[]),t.get(n)}),u=s===`road`?880:s===`area`?450:140,d=e=>e.kind===`landmark`||Math.hypot(e.x-a,e.z-o)<(e.kind===s?u:60);if(l.some(e=>e.some(d)))continue;for(let e of l)e.push(i.label);let f=s+`:`+Math.floor(a/240)+`:`+Math.floor(o/240),p=n.get(f)||0;i.score-=p*6,n.set(f,p+1),r.push(i)}let i={...np},a=[],o=[];for(let{label:e}of r.sort(rp))i[e.kind]>0?(i[e.kind]--,a.push(e)):o.length<500&&o.push(e);return a.push(...o.slice(0,500-a.length)),a.sort((e,t)=>t.priority-e.priority||Math.hypot(e.x,e.z)-Math.hypot(t.x,t.z))}function ap(e,t,n=[]){let r=[],i=e.length?Math.max(2150,Math.min(6850,e[0].size*2.85)):5200,a=111319.49*Math.cos(t.lat*Math.PI/180);for(let e of n){let n=fl(e.lon-t.lon)*a,o=(t.lat-e.lat)*111319.49;if(Math.max(Math.abs(n),Math.abs(o))>Math.min(2200,i*.47))continue;let s={name:e.name,x:n,z:o,kind:`landmark`,priority:100,height:e.height};r.push({label:s,score:100})}for(let t of tp){let n=new Set;for(let a of e){let e=a.layers[t];if(e)for(let o=0;o<e.length;o++){let s=e.feature(o),c=s.properties;if(s.type===3||t===`transportation_name`&&s.type!==2||s.type===1&&s.id&&n.has(s.id))continue;let l=ep(t,c);if(!l)continue;let u=gf(c,l.kind===`road`);if(!u)continue;s.type===1&&s.id&&n.add(s.id);let d=a.size/(s.extent||e.extent),f=Math.min(7,Math.log2(Math.max(1,c.rank||1))),p=l.kind===`sight`?Object.keys(c).filter(e=>/^name:[a-z]{2,3}$/.test(e)).length:0,m=Math.round(l.priority-f+Math.min(10,p*.7));for(let e of s.loadGeometry()){let t=s.type===1?e[0]:_f(e);if(!t)continue;let n=a.x+t.x*d,o=a.z+t.y*d,f=Math.hypot(n,o);if(f>2650||Math.max(Math.abs(n),Math.abs(o))>i/2)continue;let p={name:u,x:n,z:o,kind:l.kind,priority:m},h=m-f*.022;l.kind===`road`&&(p.angle=t.angle,h+=Math.min(8,t.length*d/75)),r.push({label:p,score:h,local:typeof c.name==`string`?c.name:null})}}}}return ip(r)}async function op(e,t,n,r){let i=ap(t,e.place,e.scale===1?dt:[]);if(!t.length||e.scale>1){let t=await nt(),r=111319.49*Math.cos(e.place.lat*Math.PI/180)/e.scale;for(let a of t.cities){let t=(e.place.lat-a.lat)*111319.49/e.scale;if(Math.abs(t)>n*.5)continue;let o=fl(a.lon-e.place.lon)*r;if(!(Math.abs(o)>n*.5)&&(i.push({x:o,z:t,name:a.name,kind:`area`,priority:a.isCapital?92:69}),i.length>=220))break}}for(let t of i)t.y=e.terrainHeight(t.x,t.z)+(t.height??(t.kind===`area`?26:t.kind===`road`?3:13));let a=null,o=null;return{span:n,labels:i,tiles:t.length,base:r,draw:function(){if(a)return a;if(!t.length)return r;a=document.createElement(`canvas`),a.width=a.height=1536;let e=a.getContext(`2d`);return r&&e.drawImage(r,0,0,a.width,a.height),df(e,t,n),a},detail:function(e,n,r,i){if(!t.length)return null;if(o&&o.width===i&&o.size===r&&Math.abs(e-o.x)<r*.19&&Math.abs(n-o.z)<r*.19)return o;let a=o?.canvas??document.createElement(`canvas`);a.width=a.height=Math.min(2560,Math.ceil(i*1.4));let s=r*1.4;return df(a.getContext(`2d`),t,s,e,n),o={x:e,z:n,canvas:a,size:r,range:s,width:i}},covers:(e,n)=>t.some(t=>e>=t.x&&e<=t.x+t.size&&n>=t.z&&n<=t.z+t.size)}}var sp=new Float32Array(256);for(let e=1;e<256;e++)sp[e]=(e-20)**2*(e<20?-1.25:.16);async function cp(e,t){let n=new Image;n.src=e,await n.decode();let r=n.naturalWidth,i=n.naturalHeight,a=new Uint8Array(r*i*(t?1:3)),o=document.createElement(`canvas`);o.width=Math.min(r,2048),o.height=128;let s=o.getContext(`2d`,{willReadFrequently:!0});for(let e=0;e<i;e+=o.height)for(let c=0;c<r;c+=o.width){let l=Math.min(o.width,r-c),u=Math.min(o.height,i-e);s.drawImage(n,c,e,l,u,0,0,l,u);let{data:d}=s.getImageData(0,0,l,u);for(let n=0;n<u;n++){let i=(e+n)*r+c;if(t)for(let e=0;e<l;e++)a[i+e]=d[(n*l+e)*4];else for(let e=0;e<l;e++){let t=(n*l+e)*4,r=(i+e)*3;a[r]=d[t],a[r+1]=d[t+1],a[r+2]=d[t+2]}}}return o.width=o.height=0,{width:r,height:i,pixels:a}}function lp(e,t,n,r,i,a,o,s){let c=e[3*t+s],l=e[3*n+s],u=e[3*r+s],d=e[3*i+s];return Math.round((c+(l-c)*a)*(1-o)+(u+(d-u)*a)*o)}function up(e,t,n,r){let{width:i,height:a,pixels:o}=e,s=((n+180)%360+360)%360*(i/360)-.5,c=Math.max(0,Math.min(a-1,(90-t)*(a/180)-.5)),l=Math.floor(s),u=Math.floor(c),d=s-l,f=c-u,p=u*i+(l<0?i-1:l),m=u*i+(l+1)%i,h=u<a-1?i:0,g=p+h,_=m+h;if(r===`color`)return lp(o,p,m,g,_,d,f,0)<<16|lp(o,p,m,g,_,d,f,1)<<8|lp(o,p,m,g,_,d,f,2);let v=o[p],y=o[m],b=o[g],x=o[_],S=(1-d)*(1-f),C=d*(1-f),w=(1-d)*f,T=d*f,E=(v?0:S)+(y?0:C)+(b?0:w)+(x?0:T);return r===`water`?E>=.5:E>=.5?0:sp[v]*S+sp[y]*C+sp[b]*w+sp[x]*T}async function dp(){let e=await cp(`./atlas/relief.png`,!0),t=await cp(`./textures/earth/day.jpg`,!1);return{width:e.width,heightPixels:e.height,cellDegrees:360/e.width,height:(t,n)=>up(e,t,n,`height`),isWater:(t,n)=>up(e,t,n,`water`),color:(e,n)=>up(t,e,n,`color`)}}var fp,pp=[{sun:[-.53,.305,-.85],light:0xfff1cb,intensity:2.52,ambient:1.72,fog:0xb4dff1,density:86e-5,top:1202094,sky:4234208,shade:7902906,cloud:0xffffff,glare:0xffedca,towers:1.4,shore:6680540,deep:215418,bank:1657674,waves:1},{sun:[-.485,.205,-.87],light:0xffdb9f,intensity:2.47,ambient:1.6,fog:0xcadae5,density:.00104,top:1260656,sky:5476804,shade:8491947,cloud:0xfff6df,glare:0xffc97e,towers:.9,shore:4038054,deep:734808,bank:2373963,waves:.51},{sun:[-.435,.132,-.9],light:0xffbe74,intensity:3.1,ambient:1.44,fog:0xf6b890,density:88e-5,top:3157608,sky:7890835,shade:9594233,cloud:0xffc494,glare:0xff992e,towers:.58,shore:4956825,deep:1262680,bank:6306364,waves:.78}];function mp(e,t,n,r){let i=new K(e,t,n,r);return i.wrapS=i.wrapT=V,i.generateMipmaps=!0,i.magFilter=h,i.minFilter=_,i.needsUpdate=!0,i}function hp(){let e=2647;function t(){return(e=Math.imul(1664525,e)+0x3c6ef35f>>>0)/4294967296}let n=262144,r=new Float32Array(n),i=new Uint8Array(n*4);for(let e=64,n=.52;e>=2;e/=2,n*=.58){let i=512/e,a=Float32Array.from({length:i*i},()=>t()-.5);for(let t=0;t<512;t++){let o=Math.floor(t/e),s=o*i,c=(o+1)%i*i,l=t%e/e;l*=l*(3-2*l);for(let o=0;o<512;o++){let u=Math.floor(o/e),d=(u+1)%i,f=o%e/e;f*=f*(3-2*f),r[t*512+o]+=n*((1-l)*((1-f)*a[s+u]+f*a[s+d])+l*((1-f)*a[c+u]+f*a[c+d]))}}}let a=e=>Math.max(0,Math.min(255,Math.round(e*255)));for(let e=0;e<n;e++){let t=e%512,o=e-t;i[4*e]=a(.5+r[e]),i[4*e+1]=a(.5+r[(e+76928)%n]),i[4*e+2]=a(.5+(r[o+(t+1)%512]-r[o+(t+512-1)%512])*6),i[4*e+3]=a(.5+(r[(e+512)%n]-r[(e+n-512)%n])*6)}let o=2048,s=new Uint8Array(o*256);function c(e,t,n){let r=n*1.53,i=n*1.24;for(let c=Math.max(0,Math.floor(t-i));c<t+i&&c<256;c++){let l=(c-t)/i;for(let t=Math.floor(e-r);t<e+r;t++){let i=(t-e)/r,u=c*o+(t+o)%o,d=Math.max(0,1-i*i-l*l);s[u]=Math.max(s[u],a(d*d*(.45+n*.015)))}}}for(let e=0;e<26;e++){let n=(e+t()*.55)*o/26,r=t()**2*73+25;for(let e=0;e<14;e++){let e=(t()-.5)*86,i=r*(1-Math.abs(e)/63)*(.58+t()*.42),a=10+t()*16;for(let r=0;r<=5;r++)c(n+e+t()*11,12+i*r/5,a*(.6+.4*t()))}}return{noise:mp(i,512,512),clouds:mp(s,o,256,W)}}var gp,_p=`
  uniform sampler2D turbulence;
  uniform vec3 sun, haze, skyColor, glare;
  uniform float time;

  vec3 gradient(float y) {
    return mix(haze, skyColor, 1. - exp(-6. * max(0., y)));
  }
`,em=`
  ${_p}
  varying vec3 ray;
  uniform sampler2D billows;
  uniform vec3 topColor, cloudLight, cloudShade;
  uniform float towers;

  void main() {
    vec3 dir = normalize(ray);
    float y = max(0., dir.y);
    float angle = length(dir-sun);
    float aureole = exp(-angle * 3.4);
    vec3 color = mix(gradient(y), topColor, smoothstep(.23, 1., y));
    color += glare * aureole * .45;

    // High cirrus moves slowly above the denser cumulus.
    vec2 plane = dir.xz / (y + .115) + cameraPosition.xz / 11000.;
    vec2 streaks = plane * vec2(.08, .23) + time * .00095;
    vec2 wind = texture2D(turbulence, streaks * .53).rg - .5;
    float ice = texture2D(turbulence, streaks + wind*.09).g;
    ice += texture2D(turbulence, streaks*4.2).r * .27;
    color = mix(color, cloudLight, smoothstep(.64, 1.05, ice) * smoothstep(.05,.38,y) * .38);

    float alpha = 0.;
    if (y < .6 * towers) {
      vec3 atClouds = normalize(dir + cameraPosition / 8000.);
      float u = atan(atClouds.x, -atClouds.z) / 6.2831853;
      float v = atClouds.y / towers;
      vec2 uv = vec2(u + time * .00035, v/6.2831853);
      // Periodic horizontal coordinates prevent a visible seam when looking aft.
      vec2 warp = texture2D(turbulence, uv * 6.).rg - .5;
      vec2 detail = texture2D(turbulence, uv * 32. + time*.0015).rg - .5;
      uv += warp*.019 + detail*.005;
      vec2 mapUV = vec2(uv.x, clamp(uv.y*8., .003, .9));
      float cloud = texture2D(billows, mapUV).r;
      float mist = texture2D(billows, mapUV, 2.5).r;
      float side = dir.x*sun.z - dir.z*sun.x;
      vec2 offset = vec2(side * .005, .033);
      float shadow = texture2D(billows, mapUV + offset, 1.6).r;
      float light = clamp(.51 + cloud*.42 - shadow*.78 + detail.x*.36 + warp.y*.3 + v*.79, 0., 1.);
      vec3 vapor = mix(cloudShade, cloudLight, light);
      vapor += glare * (.08 + .33*aureole) * (1.-shadow) * (.66 - cloud*.36);
      float density = mix(cloud, mist, .36) * (1. + detail.y*.96 + warp.x*.62);
      alpha = (1. - exp(-4.9 * max(0.,density))) * .92;
      alpha *= smoothstep(.003,.082,y/towers) * (1.-smoothstep(.32,.53,y/towers));
      color = mix(color, vapor, alpha);
    }
    float glow = (1.-alpha*.8) * (exp(-angle * 14.) * .86 + exp(-angle * 58.) * 1.2);
    color += glare * glow;
    color = mix(color, vec3(1., .995, .93), (1.-alpha*.83)*(1.-smoothstep(.017,.019,angle)));
    gl_FragColor = vec4(color, 1.);
  }
`,tm=`
  uniform sampler2D terrain;
  uniform float span;
  varying vec3 point;
  varying float ridge;
  void main() {
    // Concentrate vertices near the pilot and estimate the local horizon of
    // the terrain along the water's mirror direction, once per vertex.
    vec2 d = position.xy * 2.;
    vec2 offset = d * (280. + d*d * 6400.);
    point = vec3(cameraPosition.x + offset.x, 0., cameraPosition.z - offset.y);
    vec2 dir = normalize(point.xz - cameraPosition.xz + vec2(.001));
    ridge = 0.;
    #ifdef HAS_TERRAIN
      float range = 16.;
      for (int i = 0; i < 9; i++) {
        vec2 uv = (point.xz + dir*range) / span + .5;
        float height = texture2D(terrain, uv).r;
        ridge = max(ridge, height/range);
        range *= 1.74;
      }
    #endif
    ridge = min(1.7, ridge);
    gl_Position = projectionMatrix * viewMatrix * vec4(point, 1.);
  }
`,nm=`
  ${_p}
  uniform sampler2D terrain;
  uniform vec3 shallowColor, deepColor, bankColor;
  uniform float span, waves, density;
  varying vec3 point;
  varying float ridge;

  // Float textures may use nearest filtering. Interpolate the four samples
  // explicitly so the tide does not reveal the terrain's square grid.
  float depthAt(vec2 pos) {
    #ifdef HAS_TERRAIN
      ivec2 size = textureSize(terrain, 0);
      vec2 pixel = clamp((pos/span + .5) * (vec2(size)-1.), vec2(0.), vec2(size)-1.01);
      ivec2 a = ivec2(pixel);
      vec2 f = fract(pixel);
      return -mix(
        mix(texelFetch(terrain, a, 0).r, texelFetch(terrain, a+ivec2(1,0), 0).r, f.x),
        mix(texelFetch(terrain, a+ivec2(0,1), 0).r, texelFetch(terrain, a+ivec2(1,1), 0).r, f.x), f.y);
    #else
      return 40.;
    #endif
  }

  void main() {
    vec3 delta = point - cameraPosition;
    float distanceToEye = length(delta);
    vec3 view = delta / distanceToEye;
    vec2 p = point.xz;
    vec2 flow = vec2(.004, -.009) * time;
    vec4 swell = texture2D(turbulence, p*.003 + flow*.2);
    vec4 wave = texture2D(turbulence, p * vec2(.017,.029) - flow);
    vec4 crest = texture2D(turbulence, p.yx * vec2(.128,.061) + flow*3.);
    vec2 slope = (swell.ba-.5)*.105 + (wave.ba-.5)*.245 + (crest.ab-.5)*.195;
    slope *= waves;
    vec3 normal = normalize(vec3(slope.x, 1., slope.y));
    vec3 mirror = reflect(view, normal);
    float grazing = clamp(dot(normal,-view), 0., 1.);
    float fresnel = .065 + .78 * pow(1.-grazing, 4.);
    float depth = max(.0,depthAt(p));
    float reef = smoothstep(0., 1., swell.g*.72 + wave.r*.28);
    float absorption = exp(-depth*.044) * (.67 + .51*reef);
    vec3 water = mix(deepColor, shallowColor, absorption);
    water *= .77 + swell.r*.26 + wave.g*.2;
    float shore = smoothstep(-.088, .11, ridge + slope.y - mirror.y);
    vec3 reflection = mix(gradient(abs(mirror.y)), bankColor, shore*.95);
    vec3 color = mix(water, reflection, fresnel);
    float sparkle = max(0., dot(mirror,sun));
    float glint = .45*pow(sparkle, 72.) + 2.8*pow(sparkle, 1550.);
    color += glare * glint * (1.-shore) * (.32+fresnel);

    // Broken lines of foam recede in the shallows.
    float tide = depth + wave.r * 1.55 + crest.g * .73;
    float surge = .5 + .5*sin(tide*2.25 - time*1.62);
    float foam = (1.-smoothstep(.28, 1.66,depth))*.72;
    foam += (1.-smoothstep(1.,6.,depth)) * smoothstep(.86,1.,surge) * wave.g;
    color = mix(color, vec3(.94,.99,1.), clamp(foam*waves,0.,.94));
    float fog = density * distanceToEye;
    gl_FragColor = vec4(mix(haze, color, exp(-fog*fog)), 1.);
  }
`;function rm(e,t,{heightMap:r,span:i=4600}={}){let a=pp[t]??pp[0],o=new l(...a.sun).normalize(),s=new p(a.light,a.intensity);s.position.copy(o).multiplyScalar(900);let c=new n(0xd6ecff,t===2?0xdc9a7a:0x9cabb7,a.ambient);e.add(c,s),e.fog=new P(a.fog,a.density),gp??=hp();let u=e=>({value:new G(e).convertLinearToSRGB()}),d={time:{value:0},sun:{value:o},turbulence:{value:gp.noise},haze:u(a.fog),skyColor:u(a.sky),glare:u(a.glare)},f=new y(new x(1,32,16),new R({uniforms:{...d,billows:{value:gp.clouds},towers:{value:a.towers},cloudLight:u(a.cloud),cloudShade:u(a.shade),topColor:u(a.top)},vertexShader:`
      varying vec3 ray;
      void main() {
        ray = position;
        vec3 dir = mat3(viewMatrix) * position;
        gl_Position = (projectionMatrix * vec4(dir, 1.)).xyww;
      }
    `,fragmentShader:em,side:1,depthWrite:!1}));f.frustumCulled=!1,f.renderOrder=1e3;let m=new y(new k(1,1,128,128),new R({uniforms:{...d,terrain:{value:r??null},span:{value:i},shallowColor:u(a.shore),deepColor:u(a.deep),bankColor:u(a.bank),density:{value:a.density},waves:{value:a.waves}},defines:r?{HAS_TERRAIN:1}:{},vertexShader:tm,fragmentShader:nm}));m.frustumCulled=!1,m.renderOrder=900;let h=[365,510].map((t,n)=>{let r=new y(new k(5600,5600),new R({transparent:!0,depthWrite:!1,uniforms:{...d,tint:u(a.cloud)},vertexShader:`
        varying vec3 world;
        void main(){
          world=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
        }`,fragmentShader:`
        varying vec3 world;
        uniform sampler2D turbulence;
        uniform float time;
        uniform vec3 tint, haze;
        void main(){
          vec2 uv=world.xz*.00069+vec2(.0012*time,world.y*.0056);
          float fog=texture2D(turbulence,uv).r*.62+texture2D(turbulence,uv*2.9).g*.25
            +texture2D(turbulence,uv*8.).r*.13;
          float d=cameraPosition.y-world.y;
          float opacity=smoothstep(.28,.69,fog)*smoothstep(0.,75.,d);
          gl_FragColor=vec4(mix(haze,tint,smoothstep(.29,.56,fog)),.89*opacity);
        }`}));return r.rotation.x=-Math.PI/2,r.position.y=t,r.renderOrder=n,e.add(r),r});return e.add(f,m),{update(e,t,n){for(let t of h)t.visible=e.position.y>t.position.y;d.time.value=n?0:t}}}var{clamp:im,lerp:am}=a;function om(e,t){let r=new y(new x(1,32,16),new R({depthWrite:!1,side:1,vertexShader:`varying vec3 dir;
      void main(){
        dir=position;
        gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
      }`,fragmentShader:`varying vec3 dir;
      void main(){
        vec3 v=normalize(dir);
        float g=length(v-normalize(vec3(-.55,.4,-.95)));
        float t=max(0.,v.y);
        vec3 color=mix(vec3(.97,.885,.795),vec3(.19,.49,.8),1.-exp(-t*3.8));
        color+=vec3(1.,.8,.54)*(.39*exp(-g*4.)+1.3*exp(-g*20.));
        gl_FragColor=vec4(color,1.);
      }`}));r.frustumCulled=!1,r.renderOrder=1001;let i=new p(0xffe1bb,t?3.2:2.36);i.position.set(-600,t?360:620,-580),e.add(r,i,new n(0xddeeff,0xf4c8a4,t?1.42:1.97)),e.fog=new P(0xc8ddee,t?33e-5:4e-4)}function sm(e,t,n,r){if(e.kind!==`pin`||t.some(e=>e.layers.building?.length||e.layers.transportation?.length))return!1;for(let t of[-7500,0,7500])for(let i of[-7500,0,7500]){let a=pl(e,t,i);if(!n.isWater(a.lat,a.lon)||r?.(t/6,i/6)>0)return!1}return!0}async function cm(e,t){let[n,r]=await Promise.all([fp??=dp().catch(e=>{throw fp=void 0,e}),ou(e,t)]);if(t.aborted)throw new DOMException(`Canceled`,`AbortError`);let{tiles:i,grid:a,dem:o}=r,s=e.kind===`landmark`,c=new O;if(sm(e,i,n,o)){let t={scene:c,place:e,pose:{x:0,z:0,y:125,yaw:.55,pitch:-.42},limit:1950,scale:1,detail:`Open water`,terrainHeight:()=>0,update:rm(c,0).update,positionAt:(t,n)=>pl(e,t,n)};return t.chart=await op(t,[],6400,null),t}let l=!i.length&&!o&&!s,u=l?28:1,d=(t,n)=>pl(e,t*u,n*u);om(c,l);let f=i.length?im(a.width*2.85,2150,6850):5200,p=Math.min(1950,f*.39),m=document.createElement(`canvas`);m.width=m.height=i.length?2048:1024;let h=m.getContext(`2d`),g=document.createElement(`canvas`),_=g.width=g.height=l?352:96,v=g.getContext(`2d`),b=v.createImageData(_,_),x=(e,t)=>im(e*t,0,255);for(let e=0;e<_;e++)for(let t=0;t<_;t++){let{lat:r,lon:i}=d(f*((t+.5)/_-.5),f*((e+.5)/_-.5)),a=n.isWater(r,i),o=a?3172220:n.color(r,i),s=4*(t+e*_),c=a?1:l?.98:1.13;b.data[s]=x(o>>16&255,c),b.data[s+1]=x(o>>8&255,c),b.data[s+2]=x(o&255,c),b.data[s+3]=255}v.putImageData(b,0,0),h.drawImage(g,0,0,m.width,m.height),i.length&&n.isWater(e.lat,e.lon)&&(h.fillStyle=`#999f7f`,h.fillRect(0,0,m.width,m.height));let S=i.length?tf(m,i,f):0,C=new U(m);C.anisotropy=4,C.colorSpace=te;let w=new k(f,f,192,192);w.rotateX(-Math.PI/2);let T=w.attributes.position,E=new Float32Array(193**2),D=1/0;for(let e=0;e<T.count;e++){let t=T.getX(e),r=T.getZ(e),i=o?.(t,r);if(!Number.isFinite(i)){let e=d(t,r);i=n.height(e.lat,e.lon)}E[e]=l?i/7:i,D=Math.min(D,E[e])}for(let e=0;e<T.count;e++)E[e]+=65-D,T.setY(e,E[e]);w.computeVertexNormals();let A=new y(w,new ee({map:C,side:2}));c.add(A);let j=(e,t)=>E[t*193+e];function M(e,t){let n=im((e/f+.5)*192,0,191.999),r=im((t/f+.5)*192,0,191.999),i=Math.floor(n),a=Math.floor(r);return am(am(j(i,a),j(i+1,a),n-i),am(j(i,a+1),j(i+1,a+1),n-i),r-a)}let N=new y(new k(14e3,14e3),new ee({color:8688251}));N.rotation.x=-Math.PI/2,N.position.y=-100,c.add(N);let P=[];if(!l)for(let t of dt){let n=fl(t.lon-e.lon)*111319.49*Math.cos(e.lat*Math.PI/180),r=(e.lat-t.lat)*111319.49;if(Math.max(Math.abs(n),Math.abs(r))>Math.min(f*.47,2200))continue;P.push({x:n,z:r,radius:t.radius});let i=fn(t);i.position.set(n,M(n,r),r),c.add(i)}let F=i.length?pd(c,i,M,P):0,I=s?im(.86*e.height+75,98,1100):l?680:F?565:660,L=s?im(Math.max(e.height*1.85,e.radius*1.6),150,p*.92):Math.min(l?600:490,p*.65),R=M(0,0)+(s?e.height*.38:0),z=i.length===1?i[0]:null,B=e.bearing??(z?Math.atan2(z.x+z.size/2,z.z+z.size/2):0),V=Math.sin(B)*L,H=Math.cos(B)*L,W=Math.max(M(0,0)+I,M(V,H)+98),G={scene:c,terrainHeight:M,update(){},place:e,pose:{x:V,y:W,z:H,yaw:B,pitch:Math.min(-.39,-Math.atan2(W-R,L))},limit:p,scale:u,detail:F?F.toLocaleString(`en-US`)+` buildings`:S?`Street map`:l?`Regional relief`:o?`Elevation map`:`Regional terrain`,positionAt:d,tiles:i.length,dem:!!o};return G.chart=await op(G,i,f,m),G}var lm=`<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>`,um=`<svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/></svg>`,dm=`
  <div class="atlas-globe" aria-label="Drag Earth to rotate, scroll to zoom or click a point to pin it"></div>
  <div class="atlas-markers"></div>
  <div class="atlas-shade"></div>
  <div class="atlas-browser">
    <h1>Earth Atlas</h1>
    <form class="atlas-search" role="search">${lm}
      <input type="search" name="location" aria-label="Find a place" placeholder="City, country, landmark or coordinates" maxlength="100" autocomplete="off" spellcheck="false" disabled>
    </form>
    <div class="atlas-tabs" role="group" aria-label="Browse places" hidden>
      <button data-list="world">Continents</button>
      <button data-list="city">Cities</button>
      <button data-list="landmark">Landmarks</button>
    </div>
    <button class="atlas-back" hidden><svg class="flip"><use href="#arrow"/></svg><span></span></button>
    <div class="atlas-list"><p>Loading the atlas…</p></div>
    <button class="more-places" hidden>${lm}<span>Search OpenStreetMap</span></button>
  </div>
  <div class="atlas-zoom">
    <button aria-label="Zoom in" title="Zoom in"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>
    <button aria-label="Zoom out" title="Zoom out"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button>
    <button aria-label="Reset globe" title="Reset globe"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.4" ry="9.5"/><path d="M3 12h18"/></svg></button>
  </div>
  <div class="atlas-selection" hidden>
    <div class="selection-copy">${um}<div><strong></strong><span></span></div></div>
    <button class="fly-here"><svg><use href="#pilot"/></svg>Fly here</button>
  </div>
  <div class="atlas-foot"><span>Drag to rotate &nbsp; · &nbsp; Click to pin</span>
    <button class="atlas-credits">Map data</button></div>
  <div class="atlas-preparing" hidden><div><i></i><span role="status"></span><button>Cancel</button></div></div>`,fm=(e,t,n)=>Math.abs(e).toFixed(4)+`° `+(e>=0?t:n),pm=e=>fm(e.lat,`N`,`S`)+`  ·  `+fm(e.lon,`E`,`W`),mm=e=>e.normalize(`NFD`).replace(/\p{M}/gu,``).toLowerCase(),hm=[`London`,`New York City`,`Tokyo`,`Cairo`,`Sydney`,`Cape Town`,`Rio de Janeiro`,`Paris`,`Delhi`,`Nairobi`,`Singapore`,`Lima`,`Dubai`,`Los Angeles`,`Toronto`,`Manila`,`Seoul`,`Santiago`,`Mumbai`,`Berlin`];function gm(e,t,n,r,i){let a=document.createElement(`section`);a.className=`atlas`,a.hidden=!0,a.innerHTML=dm,e.append(a);let o=e=>a.querySelector(e),s=o(`input`),c=o(`.atlas-list`),l=o(`.atlas-tabs`),u=o(`.atlas-back`),d=o(`.atlas-selection`),f=o(`.more-places`),p=o(`.atlas-preparing`),m=fu(a,t,L),h=e.querySelector(`.map-data`),g,_,v,y,b,x,S,C=`world`,w=35,T,E,D,O,k,A,j=0,M=[],N=e=>v.get(e.code),P=e=>g.countries.filter(t=>t.continent===e);function F(e){return e.kind===`continent`?P(e.code).length+` countries & territories`:e.kind===`country`?y.get(e.continent)?.name||``:e.kind===`pin`?N(e)?.name||`Pinned coordinates`:[...new Set([e.admin,N(e)?.name])].filter(Boolean).join(`, `)}function I(){T=``,s.value=``,f.hidden=!0,A?.abort()}function L(e){if(g&&!O){if(e.kind===`pin`&&(e.code=_.findCountry(e.lat,e.lon)),x=e,e.kind===`continent`||e.kind===`country`){I(),S=e,C=`world`,w=35;let t=_.extent(e.code)||3;m.focus(e,e.kind===`continent`?1.15:Math.min(6.25,Math.max(1.26,Math.sqrt(100/t)))),V()}else m.focus(e,1.72),c.querySelectorAll(`.atlas-row`).forEach((t,n)=>t.setAttribute(`aria-pressed`,String(M[n]===e)));R(),innerWidth<760&&s.blur()}}function R(){let e=x,t=pe(g,e);d.hidden=!1,o(`.selection-copy strong`).textContent=e.name,o(`.selection-copy span`).textContent=t===e?e.kind===`pin`?pm(e):F(e):`Arrive in `+t.name,d.title=t.name+` · `+pm(t);let n=S?.kind===`country`?g.search(``,42,S.code):S?.kind===`continent`?P(S.code):C===`landmark`?dt:b;m.select(t===e?e:{...t,code:e.kind===`country`?e.code:``},n.filter(e=>e!==t))}function z(e){I(),S=null,C=e,w=35,V(),R()}function B(){if(T){let e=ml(T);if(e)return e.code=_.findCountry(e.lat,e.lon),[e];let t=mm(T),n=dt.filter(e=>mm(e.name).includes(t)),r=g.search(T,35);return[...n.filter(e=>mm(e.name).startsWith(t)),...r,...n.filter(e=>!mm(e.name).startsWith(t))]}if(S?.kind===`continent`)return P(S.code);if(S?.kind===`country`){let e=g.search(``,w+1,S.code);return[...dt.filter(e=>e.code===S.code),...e]}return C===`landmark`?dt:C===`city`?g.cities.slice(0,w+1):g.continents}function V(e=B(),t=!1){M=e,c.replaceChildren(),l.hidden=!!S||!!T,u.hidden=!l.hidden,u.hidden||(o(`.atlas-back span`).textContent=T?`Search results`:S.name);for(let e of l.querySelectorAll(`button`))e.setAttribute(`aria-pressed`,String(C===e.dataset.list));f.hidden=!T||t||T.length<3||!!window.orbitaOffline||!!ml(T);let n=document.createDocumentFragment();if(!e.length){let e=document.createElement(`p`);e.textContent=T?`No matches. Try another spelling or latitude, longitude.`:`Select Fly here or pin a point on the globe.`,n.append(e)}for(let t of e.slice(0,w)){let e=document.createElement(`button`);if(e.className=`atlas-row`,e.setAttribute(`aria-pressed`,String(t===x)),t.kind===`continent`){let n=document.createElementNS(`http://www.w3.org/2000/svg`,`svg`);n.setAttribute(`viewBox`,`0 0 40 32`),n.setAttribute(`class`,`continent-icon`);let r=document.createElementNS(n.namespaceURI,`path`);r.setAttribute(`d`,_.icon(t.code)),n.append(r),e.append(n)}else if(t.kind===`country`){let n=document.createElement(`span`);n.className=`place-code`,n.textContent=t.code,e.append(n)}else e.innerHTML=um;let r=document.createElement(`span`);r.className=`row-text`;let i=document.createElement(`b`);if(i.textContent=t.name,r.append(i),t.kind!==`continent`&&t.kind!==`country`){let e=document.createElement(`small`);e.textContent=F(t)||pm(t),r.append(e)}if(e.append(r),t.kind===`continent`){let n=document.createElement(`span`);n.className=`atlas-count`,n.textContent=P(t.code).length,e.append(n)}e.append(document.createElement(`i`)),e.onclick=()=>L(t),n.append(e)}if(e.length>w){let e=document.createElement(`button`);e.className=`atlas-load`,e.textContent=`Show more`,e.onclick=()=>{let e=c.scrollTop;w+=50,V(),c.scrollTop=e},n.append(e)}c.append(n),c.scrollTop=0}f.onclick=async()=>{let e=A=new AbortController;f.disabled=!0,o(`.more-places span`).textContent=`Searching…`;try{let t=await gl(T,AbortSignal.any([e.signal,AbortSignal.timeout(7e3)]));e.signal.aborted||V(t,!0)}catch{e.signal.aborted||(o(`.more-places span`).textContent=`Map search unavailable · Retry`)}finally{f.disabled=!1,o(`.more-places span`).textContent===`Searching…`&&(o(`.more-places span`).textContent=`Search OpenStreetMap`)}},o(`.atlas-credits`).onclick=()=>h.showModal(),s.oninput=()=>{A?.abort(),o(`.more-places span`).textContent=`Search OpenStreetMap`,T=s.value.trim(),w=35,V()},o(`form`).onsubmit=e=>{e.preventDefault(),M[0]?L(M[0]):f.hidden||f.focus()},u.onclick=()=>{T?(I(),V()):S?.kind===`country`?L(y.get(S.continent)):(z(`world`),m.reset())};for(let e of l.querySelectorAll(`button`))e.onclick=()=>z(e.dataset.list);o(`.atlas-zoom button:first-child`).onclick=()=>m.magnify(1.65),o(`.atlas-zoom button:nth-child(2)`).onclick=()=>m.magnify(1/1.65),o(`.atlas-zoom button:last-child`).onclick=()=>m.reset();function H(){O?.abort(),O=null,p.hidden=!0,k=null,j=0,a.classList.remove(`taking-off`)}function U(){H(),A?.abort(),a.hidden=!0,e.classList.remove(`mapping`)}o(`.fly-here`).onclick=async function(){if(!x||O)return;let e=O=new AbortController,t=pe(g,x);o(`.atlas-preparing span`).textContent=`Preparing `+t.name+`…`,p.hidden=!1,m.focus(t,2.75);try{let n=await cm(t,e.signal);if(e.signal.aborted)return;p.hidden=!0,a.classList.add(`taking-off`),k=n}catch(t){if(e.signal.aborted)return;console.error(t),o(`.atlas-preparing span`).textContent=`Couldn’t prepare this view. Try again.`}},o(`.atlas-preparing button`).onclick=H;function W(){let e=window.location.hash.split(`/`);if(e[0]!==`#atlas`||!e[1])return;let t;try{t=decodeURIComponent(e[1]).trim().slice(0,100)}catch{return}let n=v.get(t.toUpperCase())||dt.find(e=>mm(e.name)===mm(t))||g.search(t,6).find(e=>mm(e.name)===mm(t))||ml(t);n&&(n.kind!==`country`&&n.kind!==`continent`&&z(`city`),L(n))}async function ee(){if(e.classList.add(`mapping`),a.hidden=!1,D)return W();if(!E){E=!0;try{let[e,t]=await Promise.all([nt(),ct()]);g=e,_=t,v=new Map(g.countries.map(e=>[e.code,e])),y=new Map(g.continents.map(e=>[e.code,e])),b=hm.map(e=>g.search(e,5).find(e=>e.kind===`city`)).filter(Boolean),m.addBorders(_),s.disabled=!1,x=dt[0],z(`world`),D=!0,W()}catch(e){console.error(e),c.innerHTML=`<p>Couldn’t load the atlas.</p><button class="atlas-load">Retry</button>`,o(`.atlas-load`).onclick=ee}finally{E=!1}}}return{show:ee,hide:U,draw:function(e){if(k&&(j=n.matches?1:Math.min(1,j+e/1.65)),m.draw(e,n.matches,j),j>=1){let e=k;U(),r(e)}},key:function(e){e.code===`Escape`?O?H():T||S?u.click():i():e.target!==s&&(e.code===`Equal`&&m.magnify(1.65),e.code===`Minus`&&m.magnify(1/1.65))},get active(){return!a.hidden}}}var _m=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let e=0;e<512;e++)this.perm[e]=this.p[e&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let n,r,i,a=.5*(Math.sqrt(3)-1),o=(e+t)*a,s=Math.floor(e+o),c=Math.floor(t+o),l=(3-Math.sqrt(3))/6,u=(s+c)*l,d=s-u,f=c-u,p=e-d,m=t-f,h,g;p>m?(h=1,g=0):(h=0,g=1);let _=p-h+l,v=m-g+l,y=p-1+2*l,b=m-1+2*l,x=s&255,S=c&255,C=this.perm[x+this.perm[S]]%12,w=this.perm[x+h+this.perm[S+g]]%12,T=this.perm[x+1+this.perm[S+1]]%12,E=.5-p*p-m*m;E<0?n=0:(E*=E,n=E*E*this._dot(this.grad3[C],p,m));let D=.5-_*_-v*v;D<0?r=0:(D*=D,r=D*D*this._dot(this.grad3[w],_,v));let O=.5-y*y-b*b;return O<0?i=0:(O*=O,i=O*O*this._dot(this.grad3[T],y,b)),70*(n+r+i)}noise3d(e,t,n){let r,i,a,o,s=(e+t+n)*(1/3),c=Math.floor(e+s),l=Math.floor(t+s),u=Math.floor(n+s),d=1/6,f=(c+l+u)*d,p=c-f,m=l-f,h=u-f,g=e-p,_=t-m,v=n-h,y,b,x,S,C,w;g>=_?_>=v?(y=1,x=b=0,C=S=1,w=0):g>=v?(y=1,x=b=0,S=1,C=0,w=1):(b=y=0,S=x=1,C=0,w=1):_<v?(b=y=0,x=1,S=0,w=C=1):g<v?(y=0,b=1,S=x=0,w=C=1):(y=0,b=1,x=0,C=S=1,w=0);let T=g-y+d,E=_-b+d,D=v-x+d,O=g-S+2*d,k=_-C+2*d,A=v-w+2*d,j=g-1+3*d,M=_-1+3*d,N=v-1+3*d,P=c&255,F=l&255,I=u&255,L=this.perm[P+this.perm[F+this.perm[I]]]%12,R=this.perm[P+y+this.perm[F+b+this.perm[I+x]]]%12,z=this.perm[P+S+this.perm[F+C+this.perm[I+w]]]%12,B=this.perm[P+1+this.perm[F+1+this.perm[I+1]]]%12,V=.6-g*g-_*_-v*v;V<0?r=0:(V*=V,r=V*V*this._dot3(this.grad3[L],g,_,v));let H=.6-T*T-E*E-D*D;H<0?i=0:(H*=H,i=H*H*this._dot3(this.grad3[R],T,E,D));let U=.6-O*O-k*k-A*A;U<0?a=0:(U*=U,a=U*U*this._dot3(this.grad3[z],O,k,A));let W=.6-j*j-M*M-N*N;return W<0?o=0:(W*=W,o=W*W*this._dot3(this.grad3[B],j,M,N)),32*(r+i+a+o)}noise4d(e,t,n,r){let i=this.grad4,a=this.simplex,o=this.perm,s=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,l,u,d,f,p,m=(e+t+n+r)*s,h=Math.floor(e+m),g=Math.floor(t+m),_=Math.floor(n+m),v=Math.floor(r+m),y=(h+g+_+v)*c,b=h-y,x=g-y,S=_-y,C=v-y,w=e-b,T=t-x,E=n-S,D=r-C,O=w>T?32:0,k=w>E?16:0,A=T>E?8:0,j=w>D?4:0,M=T>D?2:0,N=+(E>D),P=O+k+A+j+M+N,F=+(a[P][0]>=3),I=+(a[P][1]>=3),L=+(a[P][2]>=3),R=+(a[P][3]>=3),z=+(a[P][0]>=2),B=+(a[P][1]>=2),V=+(a[P][2]>=2),H=+(a[P][3]>=2),U=+(a[P][0]>=1),W=+(a[P][1]>=1),ee=+(a[P][2]>=1),G=+(a[P][3]>=1),te=w-F+c,ne=T-I+c,K=E-L+c,re=D-R+c,ie=w-z+2*c,q=T-B+2*c,ae=E-V+2*c,oe=D-H+2*c,se=w-U+3*c,ce=T-W+3*c,le=E-ee+3*c,ue=D-G+3*c,de=w-1+4*c,fe=T-1+4*c,pe=E-1+4*c,me=D-1+4*c,he=h&255,ge=g&255,_e=_&255,J=v&255,et=o[he+o[ge+o[_e+o[J]]]]%32,tt=o[he+F+o[ge+I+o[_e+L+o[J+R]]]]%32,nt=o[he+z+o[ge+B+o[_e+V+o[J+H]]]]%32,rt=o[he+U+o[ge+W+o[_e+ee+o[J+G]]]]%32,it=o[he+1+o[ge+1+o[_e+1+o[J+1]]]]%32,at=.6-w*w-T*T-E*E-D*D;at<0?l=0:(at*=at,l=at*at*this._dot4(i[et],w,T,E,D));let ot=.6-te*te-ne*ne-K*K-re*re;ot<0?u=0:(ot*=ot,u=ot*ot*this._dot4(i[tt],te,ne,K,re));let st=.6-ie*ie-q*q-ae*ae-oe*oe;st<0?d=0:(st*=st,d=st*st*this._dot4(i[nt],ie,q,ae,oe));let ct=.6-se*se-ce*ce-le*le-ue*ue;ct<0?f=0:(ct*=ct,f=ct*ct*this._dot4(i[rt],se,ce,le,ue));let lt=.6-de*de-fe*fe-pe*pe-me*me;return lt<0?p=0:(lt*=lt,p=lt*lt*this._dot4(i[it],de,fe,pe,me)),27*(l+u+d+f+p)}_dot(e,t,n){return e[0]*t+e[1]*n}_dot3(e,t,n,r){return e[0]*t+e[1]*n+e[2]*r}_dot4(e,t,n,r,i){return e[0]*t+e[1]*n+e[2]*r+e[3]*i}},eh=2*Math.PI,th=([e,t,n],r,i)=>[e+r*Math.cos(i),t,n+r*Math.sin(i)];function nh(){let e=[],n=[];function r(t,r,i,a){e.push(...t,...r,...i);let o=new G(a);for(let e=0;e<3;e++)n.push(o.r,o.g,o.b)}function i(e,t,n,i,a){r(e,t,n,a),r(e,n,i,a)}return{tri:r,quad:i,stem:function(e,t,n,r=5){let a=(e,t)=>Array.from({length:r},(n,i)=>th(e,t,i*eh/r)),o=a(e[0],t[0]);for(let s=1;s<e.length;s++){let c=a(e[s],t[s]);for(let e=0;e<r;e++){let t=(e+1)%r;i(o[e],c[e],c[t],o[t],Array.isArray(n)?n[s-1]:n)}o=c}},build:function(){let r=new S;return r.setAttribute(`position`,new t(e,3)),r.setAttribute(`color`,new t(n,3)),r.computeVertexNormals(),r}}}function rh(){let{tri:e,quad:t,stem:n,build:r}=nh();n([[0,-1.6,0],[.4,1,0],[1.8,5,0],[2.7,9,0],[2.9,11.5,0]],[.46,.34,.25,.21,.32],[6771260,9004868,0xa78360,5719852],6);for(let n=0;n<12;n++){let r=2.4*n,i=5.7-n*.18,a=[4817710,5804081,3376194,7511858][n%4],o=e=>th([2.9,11.55+e*(3.7+n*.25)-e*e*(6.5-n*.36),0],e*i,r),s=o(0);for(let n=1;n<=4;n++){let i=o(n/4);for(let c of[-1,1]){let l=e=>{let t=th(o(e),Math.sin(e*Math.PI)*.78,r+c*Math.PI/2);return t[1]-=.35,t},u=l((n-1)/4+.08),d=l(n/4+.025);n===1?e(s,i,d,a):n===4?e(s,i,u,a):t(s,i,d,u,a)}s=i}}return r()}function ih(){let{tri:e,stem:t,build:n}=nh();t([[0,-1.5,0],[0,6,0]],[.52,.28],5453868);for(let t=0;t<3;t++){let n=2.2+t*3.6,r=3.4-t*.6,i=Array.from({length:7},(e,i)=>th([0,n+i%2*.65,0],r*(1-i%2*.13),i*eh/7+t));for(let r=0;r<7;r++)e(i[r],[0,n+8.9,0],i[(r+1)%7],[2115894,2646598,3897163][t]),e(i[r],i[(r+1)%7],[0,n-.5,0],1322790)}return n()}function ah(){let{tri:e,stem:t,build:n}=nh();t([[0,-.8,0],[0,4.2,0],[0,6.7,0],[0,7,0]],[.38,.42,.32,.06],5866059,7);for(let n of[-1,1]){let r=n*1.35,i=2.8+n*.7;t([[0,i,0],[r*.7,i+.25,0],[r,i+.75,0],[r,i+2.3,0],[r,i+2.53,0]],[.28,.32,.32,.26,.05],7116126);for(let t=0;t<5;t++){let n=eh*t/5;e([r,i+2.42,0],th([r,i+2.75,0],.19,n),th([r,i+2.64,0],.2,n+1),0xff8937)}}return n()}function oh(e){let{tri:t,quad:n,stem:r,build:i}=nh(),a=[[-1.45,6],[1.45,6],[2,2],[1.72,-3],[0,-8],[-1.72,-3],[-2,2]].map(([e,t])=>[e,1.15,t]);for(let e=0;e<a.length;e++){let r=a[e],i=a[(e+1)%a.length],o=e=>[e[0]*.68,-.55,e[2]*.9],s=e=>[e[0]*.93,.75,e[2]*.98];n(r,i,s(i),s(r),0xe4e6df),n(s(r),s(i),o(i),o(r),1914190),t(r,i,[0,1.15,0],0xb98554)}r([[0,1,0],[0,15,0]],[.115,.065],3228498),r([[0,1,1],[0,2.1,1],[0,2.34,1]],[1.55,1.34,1.34],[0xe5e8ed,2441045],8);for(let t of[-1,1]){let r=t>0?5.6:7.2,i=(e,n)=>[(1-n)*(e*1.4+Math.sin(e*Math.PI)*.82),2.6+(t>0?11.8:10.1)*n+e*(1-n)*.62,t*(.18+e*r*(1-n))];for(let r=0;r<4;r++)for(let a=0;a<6;a++){let o=r/4,s=a/6,c=a===1||t===1&&a===5?e:0xfff9e7;n(i(o,s),i(o+.25,s),i(o+.25,s+1/6),i(o,s+1/6),c)}}return t([0,15,0],[0,14.42,0],[1.8,14.7,.6],e),i()}function sh(){let e=[],n=[];for(let t=0;t<7;t++){let r=e=>th([0,0,0],1,eh*e/7);e.push(0,0,0,...r(t+1),...r(t)),n.push(0,0,0,.68,0,0,0,0,0,0,0,0)}let r=new S;return r.setAttribute(`position`,new t(e,3)),r.setAttribute(`color`,new t(n,4)),r}function ch(){let e=new i(1),n=e.attributes.position,r=[];for(let e=0;e<n.count;e++){let t=n.getY(e),i=.84+.57*t;r.push(i*(1+t*.25),i,i*(1-t*.12))}return e.setAttribute(`color`,new t(r,3)),e}function lh(e,t,n){let r=new c;r.name=`Surface scenery`;let a=t===0,s=t===1,u=89017+t*457;function f(){return(u=Math.imul(u,1664525)+0x3c6ef35f>>>0)/4294967296}let p=(e,t)=>e+f()*(t-e),m=(e,t=.72,n=1.16)=>new G(e).multiplyScalar(p(t,n)),h=new ee({vertexColors:!0,side:2}),g=new ee,_=new d({vertexColors:!0,transparent:!0,depthWrite:!1,side:2});_.forceSinglePass=!0;let y=[];function b(e,t=h){let n=[];return y.push({geometry:e,material:t,items:n}),(e,t,r,i,a,o,s,c=f()*eh,u)=>{let d=new v().makeRotationY(c);u&&(d.elements[1]=u[0],d.elements[9]=u[1]),d.scale(new l(i,a,o)).setPosition(e,t,r),n.push({matrix:d,tint:s})}}let x=b(a?rh():s?ih():ah()),S=b(new i(1),g),C=b(sh(),_);function w(e,t,r,i,a){let o=n(e,t);if(o<r||o>i||Math.abs(e)>1440||Math.abs(t)>1440)return;let s=(n(e+2,t)-n(e-2,t))/4,c=(n(e,t+2)-n(e,t-2))/4;if(!(s*s+c*c>a*a))return{x:e,y:o,z:t,grade:[s,c]}}function T({x:e,y:t,z:n,grade:r},i){C(e,t+.24,n,i,1,i,void 0,0,r)}function E(e,t,n,r,i,a){let o=0;for(let s=0;s<e*20&&o<e;s++){let s=f()<.24?1410:f()<.55?720:380,c=p(-s,s),l=p(-s,s)-(s<1e3?120:0),u=w(c,l,...t,n);if(!u)continue;let d=1+Math.floor(f()*i);for(let i=0;i<d&&o<e;i++){let e=i?w(c+p(-r,r),l+p(-r,r),...t,n):u;e&&(a(e),o++)}}}if(E(a?264:s?2140:228,a?[1.3,38]:s?[1.5,159]:[1.4,132],a?.53:.84,a?24:56,s?34:9,e=>{let{x:t,y:n,z:r}=e,i=p(.58,1.43)*(s?1-.32*n/160:1),o=s&&f()<.26?0xaad4f8:0xfffee9;x(t,n-.16,r,i,i*p(.86,1.21),i,m(o)),T(e,i*(a?5:s?5.2:2.5))}),!s){let e=b(ch()),t=a?[4098362,8232762,2454595,4358450]:[9077051,5399617,9605191,6252862];E(a?2880:1430,[a?4:1.2,206],.97,a?35:24,a?32:12,n=>{let{x:r,y:i,z:o}=n,s=a?p(2.5,7.1):p(.65,2.8),c=s*p(.6,1.52),l=t[Math.floor(f()*t.length)];e(r,i+c*.16,o,s,c,s*p(.72,1.31),m(l)),T(n,1.6*s)})}let D=a?7564128:s?9015964:0xb26440;if(E(a?215:s?432:1170,[-1.2,260],1.18,15,7,e=>{let{x:t,y:n,z:r}=e,i=p(.7,a?4.7:7.8);S(t,n,r,i,i*p(.6,1.35),i*p(.76,1.42),m(D,.53,1.3)),T(e,i*1.5)}),a){let e=[b(oh(0xe05232)),b(oh(1674412))],t=[];for(let r=0;r<6;r++){let i=[112,225,380,580,760,920][r];for(let a=0;a<100;a++){let a=p(-i,i),o=p(-i,i*.43);if(t.some(e=>Math.hypot(a-e.x,o-e.z)<125)||[[0,0],[12,0],[-12,0],[0,12],[0,-12]].some(([e,t])=>n(a+e,o+t)>-1))continue;let s=p(1.08,1.55);e[r%2](a,0,o,s,s,s,void 0,p(.67,1.49)*(r%2?1:-1)),t.push({x:a,z:o});break}}let r=[];for(let[e,t,n,i,a]of[[-64,-45,50,84,18],[108,-54,43,74,18],[78,60,35,18,10]])for(let o=0,s=0;o<500&&s<a;o++){let a=e+p(-n,n),o=t+p(-i,i),c=w(a,o,1.6,10,.55);if(!c||r.some(e=>Math.hypot(a-e.x,o-e.z)<7.5))continue;let l=p(.83,1.41);x(a,c.y-.12,o,l,l*p(.94,1.41),l,m(0xffffe9)),T(c,l*5.3),r.push(c),s++}}for(let{geometry:e,material:t,items:n}of y){if(!n.length)continue;let i=new o(e,t,n.length);n.forEach(({matrix:e,tint:t},n)=>{i.setMatrixAt(n,e),t&&i.setColorAt(n,t)}),r.add(i)}return e.add(r),r}var uh=[`Pacific Islands`,`Alpine Valley`,`Red Canyon`],dh=4600,fh=512,ph=dh/fh,{clamp:mh,smoothstep:hh,lerp:gh}=a;function _h(e){let t=3517+e*839,n=()=>(t=t*16807%0x7fffffff)/0x7fffffff,r=new _m({random:n}),i=(e,t,n)=>r.noise(e/n+7,t/n-9),a=[[-151,-43,117,99,97],[157,-104,107,157,124],[63,66,36,26,11],[-15,-546,296,245,244],[-442,-308,200,172,175],[474,-405,179,220,123],[-346,190,186,165,101],[313,282,224,177,161],[-58,595,330,204,135]];for(let e=0;e<52;e++){let e=n()*Math.PI*2,t=800+1150*n();a.push([t*Math.cos(e),t*Math.sin(e),100+n()*255,130+n()*210,80+n()*200])}return function(t,n){let r=i(t,n,330),o=i(t,n,123),s=i(t,n,46),c=i(t,n,24),l=i(t,n,72);if(e===0){let e=t+27*r+7*s,i=n+21*o+8*c,u=-45;for(let[t,n,r,o,s]of a){let a=(e-t)/r;if(Math.abs(a)>1.9)continue;let c=(i-n)/o,l=Math.sqrt(a*a+c*c);if(l>1.9)continue;let d=Math.max(0,1-l),f=l>1?(1-l)*42:s*(.14*d+.86*d**1.35);u=Math.max(u,f)}return u+(o*4+l*2+c)+(13*l-10*Math.abs(s)+5*c)*hh(u,3,38)}if(e===1){let e=Math.sin(n*.006)*61+Math.sin(n*.002)*124,a=Math.abs(t-e)-85+o*24,u=1-Math.abs(i(t,n,403)),d=hh(-n,420,1020),f=Math.max(.81*d,hh(a,0,550)),p=120+u*150+84*r+40*o+24*l+10*s+5*c+d*60;return-18+(a+45)*.38*(1-hh(a,20,145))+p*f+l*4}let u=Math.sin(n*.0085)*52+Math.sin(n*.003)*103,d=Math.abs(t-u)-40+o*14+s*3,f=d+19*r+3*c,p=-12+Math.min(48,Math.max(0,(d+22)*.54));p+=hh(f,74,105)*32+hh(f,114,124)*37,p+=hh(f,146,153)*32;let m=hh(f,95,210)*hh(o+1.1*r,-.15,.04);return p+(97+5*s)*m+(11*r+6*l+3*c)*hh(d,-6,63)}}function eg(e){let t=new k(dh,dh,fh,fh);t.rotateX(-Math.PI/2);let n=_h(e),r=new Float32Array(513**2),i=t.attributes.position,a=(e,t)=>r[t*513+e];for(let e=0;e<i.count;e++)r[e]=n(i.getX(e),i.getZ(e)),i.setY(e,r[e]);t.computeVertexNormals();let o=new K(r,513,513,W,u);o.magFilter=o.minFilter=w,o.needsUpdate=!0;let s=new Float32Array(r.length),c=new l(...[[-.53,.305,-.85],[-.485,.205,-.87],[-.435,.132,-.9]][e]).normalize();for(let e=0;e<=fh;e++)for(let t=0;t<=fh;t++){let n=a(t,e),r=0;if(n>-2)for(let i=2;i<110;i+=1+i*.12){let o=Math.round(t+i*c.x),s=Math.round(e+i*c.z);if(o<0||s<0)break;let l=(a(o,s)-n)/(i*ph)-c.y;r=Math.max(r,hh(l,-.03,.18))}s[e*513+t]=r}return t.setAttribute(`shade`,new N(s,1)),{geometry:t,terrainHeight:function(e,t){let n=mh((e+dh/2)/ph,0,511.999),r=mh((t+dh/2)/ph,0,511.999),i=Math.floor(n),o=Math.floor(r);return gh(gh(a(i,o),a(i+1,o),n-i),gh(a(i,o+1),a(i+1,o+1),n-i),r-o)},heightMap:o,sun:c}}function tg(){let e=8447,t=new Uint8Array(65536);for(let n=0;n<t.length;n++)t[n]=(e=e*16807%0x7fffffff)%256;let n=new K(t,256,256,W);return n.wrapS=n.wrapT=V,n.needsUpdate=!0,n}var ng=590,rg=78,ig=Math.PI*2,ag=e=>Math.max(0,Math.min(1,e));function og(e,t,n){let r=ag((n-e)/(t-e));return r*r*(3-2*r)}function sg(e){return()=>(e=e*16807%0x7fffffff)/0x7fffffff}function cg(e,t){return t.set(4.4*Math.sin(.041*e)+1.5*Math.sin(.091*e+.7),3.5*Math.cos(.052*e)+2.1*Math.sin(.075*e),-e)}function lg(e){return .5-Math.abs(.5-e/ng)}var ug=[[[1250853,0xa3a9ba,0xffbc69,0xe68f4c],[1576986,6566696,0xff8f49,0xff5736],[2300450,0xca9573,0xfbead4,0xffb174],[1778486,0xa4b2c9,0xe1f2ff,0xc8d6f0]],[[2232370,9982513,0xffc85a,0xff9b2f],[4131098,9971208,0xffec82,0xffb141],[5114146,0xf9711b,0xffebae,0xff953d],[4789551,0xe58451,0xffe4a3,0xffbc8d]],null,[[2690841,0xe36b3e,0xffba75,0xe77143],[1509921,8533054,0xff5336,0xf33736],[3542054,0xef4d36,0xffb271,0xff7858],[2887724,0xc84a34,0xffcfa0,0xff9d70]],[[2363172,0xd36b38,0xffe7bf,0xffcc9e],[2493484,0xb43643,0xffb671,0xfc8356],[1053991,2712448,0xbdfbff,8963829],[2823728,0xb5664c,0xffdda0,0xffcd84]],[[3350832,0xd3a461,0xfff4bf,0xffe5ad],[727603,2384497,0xffda87,8901341],[1384738,9275189,0xfffa90,0xffde66],[3547158,0xc9973d,0xfff7b2,0xffefbd]],[[734534,4764862,0xe1fff7,0xbcffff],[202037,423046,5176797,5568236],[406345,1223065,0xc9fff5,8454091],[1257029,6467267,0xd5fff9,0xa9fff4]],[[264226,1655736,0xb8e3ff,7718911],[132385,1517955,3719167,4294390],[1511747,5654732,0xbbd4ff,0x9c89fa],[1971523,7496657,0xc9f7ff,0xb9a5ff]]],dg={};function fg(e,t){let n=new Uint8Array(e*e*4),r=sg(7321),i=Float32Array.from({length:65536},r);function a(e,t,n){e*=n,t*=n;let r=Math.floor(e),a=Math.floor(t);e-=r,t-=a;let o=e*e*(3-2*e),s=t*t*(3-2*t),c=r&n-1,l=r+1&n-1,u=(a&n-1)<<8,d=(a+1&n-1)<<8;return(i[c+u]*(1-o)+i[l+u]*o)*(1-s)+(i[c+d]*(1-o)+i[l+d]*o)*s}let o=new Float32Array(e*e);for(let r=0;r<e;r++)for(let s=0;s<e;s++){let c=r*e+s,l=s/e,u=r/e,d=a(l,u,64)*.28+a(l,u,128)*.15+a(l,u,256)*.08,f=a(l,u,8)*.44+a(l,u,16)*.32+a(l,u,32)*.24;if(t){n[4*c]=255*(a(l,u,4)*.42+f*.49+d*.17),n[4*c+1]=255*(d+a(l,u,32)*.48),n[4*c+2]=255*(a(u,l,4)*.71+a(u,l,16)*.29),n[4*c+3]=255*(a(l,u,4)*.66+a(l,u,8)*.34);continue}let p=l*7+a(l,u,4)*1.3+f*.63+d*.22,m=u*7+a(u,l,4)*1.3+a(u,l,16)*.42+d*.28,h=Math.floor(p),g=Math.floor(m),_=4,v=4;for(let e=g-1;e<=g+1;e++)for(let t=h-1;t<=h+1;t++){let n=(t+7)%7+(e+7)%7*7,r=t+.06+.88*i[500+n]-p,a=e+.06+.88*i[700+n]-m,o=r*r+a*a;o<_?(v=_,_=o):o<v&&(v=o)}let y=Math.exp(-7*(Math.sqrt(v)-Math.sqrt(_)));o[c]=.75*f+d-.24*y,n[4*c]=255*ag(o[c]-.06),n[4*c+1]=255*y}if(t)return n;for(let t=0;t<e*e;t++){let r=t&~(e-1),i=o[r+(t+1&e-1)]-o[r+(t-1&e-1)],a=o[(t+e)%(e*e)]-o[(t+e*e-e)%(e*e)];n[t*4+2]=255*ag(.5+i*2.5),n[t*4+3]=255*ag(.5+a*2.5)}return n}var pg=`
  varying vec2 coords;
  varying vec3 eye, surface;
  void main(){
    eye = (modelViewMatrix*vec4(position,1.)).xyz;
    surface = normalMatrix*normal;
    coords=uv;
    gl_Position=projectionMatrix*vec4(eye,1.);
  }`,mg=`
  varying vec2 coords;
  varying vec3 eye, surface;
  uniform sampler2D basalt;
  uniform vec3 fogColor, layer;
  uniform vec3 shadowTint, litTint, glowTint;
  uniform float clock, world;
`,hg=mg+`
  void main(){
    float mantle=layer.x, metal=layer.y, solid=layer.z;
    vec3 view=normalize(-eye);
    vec3 faceN=normalize(cross(dFdx(eye),dFdy(eye)));
    vec3 n=normalize(surface);
    if (dot(n,faceN)<0.) n=-n;
    n=normalize(mix(faceN,n,.55+.39*metal-.44*solid));
    vec2 st=coords;
    vec4 bed=texture2D(basalt,st);
    vec4 detail=texture2D(basalt,st*4.+vec2(.31,.18));
    vec2 slope=(bed.ba-.5)*.68+(detail.ba-.5)*.31;
    float grain=bed.r*.72+detail.r*.28;
    n=normalize(n+vec3(slope,(slope.x-slope.y)*.45)*(1.-metal)*(.98-.77*solid));
    float shade=max(dot(n,normalize(vec3(-.41,.69,-.68))),0.);
    float rim=1.-abs(dot(view,n));
    float furnace=smoothstep(.2,.84,texture2D(basalt,st*.5+vec2(.03,clock*.007)).r);
    float heat=mix(.22,1.,mantle)*(.48+furnace*.82);
    float cracks=bed.g+detail.g*.34*mantle;
    float melt=smoothstep(.64-.365*heat,.92-.32*heat,cracks);
    float lava=1.-smoothstep(.075,.327,grain);
    vec3 ash=mix(vec3(.061,.102,.157),vec3(.091,.033,.032),mantle);
    vec3 stone=ash*(.4+grain*1.4)+mix(vec3(.29,.39,.48),vec3(.48,.138,.05),mantle)*shade*grain;
    stone+=vec3(1.,.23,.035)*(cracks*cracks*.54+furnace*.13)*heat;
    vec3 fire=mix(vec3(.89,.078,.008),vec3(1.,.7,.25),clamp(heat*(.37+.74*cracks),0.,1.));
    vec3 color=mix(stone,fire,max(melt,lava*.78*mantle)*(.48+.52*mantle));
    if (world!=2.) {
      float lamina = .5+.5*sin(44.*st.y+4.*grain+bed.g*.6);
      float mineral = grain*(.44+.81*shade);
      float seam = melt;
      if (world==0.) {
        // Fractured, speckled mineral grains between isolated hot faults.
        mineral+=.14*smoothstep(.55,.86,detail.r);
        seam=smoothstep(.73,.94,cracks)*furnace*(.41+mantle);
      } else if(world==1.) {
        // Convection exposes broad moving sheets between dark volcanic rafts.
        float lavaSheet = texture2D(basalt,st*.5+vec2(clock*.022,furnace*.27-clock*.019)).r;
        seam=max(melt,smoothstep(.45,.71,lavaSheet+.14*detail.r)*(.29+mantle));
      } else {
        // Exposed strata wind through the iron-rich Martian crust.
        mineral*=.84+lamina*.5;
        seam*=.15+mantle*.85;
      }
      color=mix(shadowTint,litTint,mineral);
      color+=glowTint*clamp(seam,0.,1.)*(.56+furnace*.6);
    }
    if (metal>.001) {
      vec2 flow=st*vec2(1.,.34)+vec2(clock*.011,-clock*.047);
      vec4 pool=texture2D(basalt,flow,2.7);
      vec4 folds=texture2D(basalt,flow*vec2(2.,.82)+.17*pool.rr+vec2(.023*clock,0.),1.75);
      vec3 r=reflect(-view,normalize(n+vec3(.38*(pool.ba-.5),.52*(folds.r-.44))));
      float shine=.5+.5*sin(7.*r.y+3.*r.x+3.*pool.r+3.*folds.r);
      float bright=.13+.33*pool.r+.33*shine+.13*folds.r+.18*rim;
      vec3 alloy=mix(vec3(.17,.031,.011),vec3(1.,.52,.069),smoothstep(.36,.8,bright));
      alloy+=vec3(.45,.48,.58)*smoothstep(.77,.94,bright);
      if(world!=2.) {
        float ribbon=world==3. ? .11*sin(r.x*19.+folds.r*7.-clock) : 0.;
        alloy=mix(shadowTint,litTint,smoothstep(.34,.84,bright+ribbon));
        alloy=mix(alloy,glowTint,smoothstep(.72,.96,bright+ribbon));
      }
      color=mix(color,alloy,metal);
    }
    if (solid>.001) {
      vec3 r=reflect(-view,n);
      float facets=abs(r.x*.75-r.y*.6);
      vec3 gold=mix(vec3(.155,.082,.042),vec3(.77,.57,.27),grain*.76+.54*shade);
      if(world!=2.) gold=mix(shadowTint,litTint,grain*.76+.54*shade);
      gold+=vec3(.53,.55,.52)*smoothstep(.54,.87,facets);
      gold+=vec3(.22,.19,.16)*smoothstep(.42,.76,bed.g);
      color=mix(color,gold,solid);
    }
    float d=length(eye);
    float haze=smoothstep(4.,74.,d);
    color*=smoothstep(0.,10.,d)*.48+.52;
    gl_FragColor=vec4(mix(color,fogColor,haze),1.);
  }`,gg=mg+`
  void main(){
    float fluid=layer.x, compressed=layer.y, core=layer.z;
    bool ice=world>=6.;
    float d=length(eye);
    vec3 v=normalize(eye);
    vec3 n=normalize(surface);
    vec2 st=coords*vec2(.5,.44);
    float wind=world==4. ? .035 : world==5. ? -.017 : world==6. ? -.012 : .043;
    vec2 drift=clock*vec2(wind,-.019);
    vec4 gust=texture2D(basalt,st*.5+drift*.54);
    vec2 bend=(gust.ba-.5)*vec2(.64,.34);
    vec2 current=st+drift+bend;
    vec4 density=texture2D(basalt,current);
    vec4 folds=texture2D(basalt,current*2.+.16*density.ba-drift*1.46);
    vec4 spray=texture2D(basalt,current*4.+.24*folds.ab+drift*.4);
    float noise=density.r*.58+folds.r*.28+spray.r*.14;
    float jet=st.y+gust.b*.11+density.a*.078+clock*.018;
    float whorl=.5+.5*sin(6.283185*st.x+6.*(noise-.5)+clock*.44);
    float light=smoothstep(.24,.75,noise);
    float weather;
    if(world==4.) weather=.23*sin(34.*jet)+.23*whorl-.08;
    else if(world==5.) weather=.15*sin(67.*jet)+.084*sin(16.*jet)+.095;
    else if(world==6.) weather=.25*gust.a+.13*sin(15.*jet)-.033;
    else weather=.29*whorl-.17+.08*sin(12.*gust.b+clock*.36);
    float cloud=clamp(light+weather+.23*(spray.g-.5),0.,1.);
    vec3 color=mix(shadowTint,litTint,smoothstep(.08,.77,cloud));
    color=mix(color,glowTint,smoothstep(.68,1.17,cloud+.13*folds.g));
    if(fluid>0.){
      vec3 flowN=normalize(n+vec3((density.ba-.5)*.83,(noise-.5)*.5));
      vec3 reflection=reflect(v,flowN);
      float ripples=sin(3.*reflection.y+9.*density.a+5.*folds.r+clock*.42);
      float crest=1.-abs(ripples);
      float pool=.48+.31*reflection.x+.44*(noise-.5)+.14*ripples;
      vec3 liquid=mix(shadowTint,litTint,smoothstep(.03,.98,pool));
      float ridge=ice ? pow(crest,5.) : smoothstep(.67,.99,pool);
      liquid+=glowTint*(ridge*.59+.14*folds.g);
      color=mix(color,liquid,fluid);
      if (compressed>0.) {
        float facet=abs(dot(reflection,vec3(.31,.81,.45)));
        float field=ice ? 1.-abs(2.*folds.b-1.) : .5+.5*sin(12.*facet+4.*noise);
        float band=smoothstep(ice?.85:.59,1.,field);
        vec3 deep=mix(shadowTint,litTint,clamp(facet+.35*pool,0.,1.));
        deep=mix(deep,glowTint,.69*band+.23*crest);
        color=mix(color,deep,compressed);
      }
    }
    if (core>0.) {
      vec3 r=reflect(v,normalize(cross(dFdx(eye),dFdy(eye))));
      float prism=abs(dot(r,vec3(.49,.68,.54)));
      vec3 dense=mix(shadowTint,litTint,.46*light+.52*prism);
      dense+=glowTint*(.35*smoothstep(.68,.93,prism)+.15*folds.g);
      color=mix(color,dense,core);
    }
    color*=mix(.49,1.,smoothstep(0.,14.,d));
    float haze=smoothstep(2.,71.,d);
    gl_FragColor=vec4(mix(color,fogColor,haze),1.);
  }`;function _g(e,n,r,i){let a=i>=4,o=[],s=[],c=[],u=new l;for(let e=0;e<=674;e++){let t=e-4;cg(t,u);let n=og(.245,.282,lg(t)),l=og(.413,.49,lg(t)),d=a?.033+l*.5:1-n*.81+l*.62,f=8.1+1.19*Math.sin(.084*t)+.65*Math.cos(.29*t)+l*4;for(let n=0;n<=64;n++){let l=ig*n/64;if(n===64)o.push(...o.slice(-192,-189));else{let e=f+.79*(Math.sin(l*3+t*.085)+.64*Math.cos(l*5-t*.197)+.35*Math.cos(l*8+t*.17))+d*(r()-.53)*1.72;if(a){let n=i===4?.17:i===5?-.09:i===6?-.05:.21;e+=1.13+.93*Math.sin(l*(i===5?6:2)+t*n)}else i===0?e*=1-.12*Math.cos(l*4-t*.031):i===1?e+=.81*Math.sin(l*2+t*.137):i===3&&(e*=1-.19*Math.cos(l*2+t*.045));let n=l+.015*(r()-.5);o.push(u.x+Math.cos(n)*e*1.09,u.y+Math.sin(n)*e,-t+(r()-.5)*.42)}let p=i===5?-.019:i===7?.025:i===4?.016:.0032;if(s.push(n/64*4+t*p,t*.069),e&&n){let t=e*65+n,i=t-65-1;r()>.5?c.push(i,i+1,t,t,t-1,i):c.push(i,i+1,t-1,t-1,i+1,t)}}}let d=new S;d.setAttribute(`position`,new t(o,3)),d.setAttribute(`uv`,new t(s,2)),d.setIndex(c),d.computeVertexNormals();let f=d.attributes.normal,p=new l,m=new l;for(let e=0;e<=674;e++){let t=e*65;p.fromBufferAttribute(f,t).add(m.fromBufferAttribute(f,t+64)).normalize(),f.setXYZ(t,p.x,p.y,p.z),f.setXYZ(t+64,p.x,p.y,p.z)}let h=new y(d,new R({uniforms:n,side:2,vertexShader:pg,fragmentShader:a?gg:hg}));return h.frustumCulled=!1,e.add(h),e=>d.setDrawRange(Math.floor(e)*64*6,31488)}function e_(e,n,r,i){let a=[],o=[],s=[],c=new l,u=new l,d=new l,f=new l(0,0,1);function p(e,t,n,s){for(let l=0;l<n;l++){let n=t+(r()-.5)*.36;cg(e+(r()-.5)*2.9,c),d.set(Math.cos(n),Math.sin(n),0),u.set(-d.y,d.x,0);let p=(.32+r()**2*1.14)*(l===0?1.32:1)*m,g=s?3.9+r()*2.1:4.8+r()*2.55,_=s?17.65:14.1,v=(r()-.5)*3,y=(r()-.5)*2,b=i===2?s?5:6:h,x=r()*ig,S=r();function C(e,t,n){let r=x+ig*e/b,i=(_-t)/(_-g);return c.clone().addScaledVector(d,t).addScaledVector(u,v*i+n*Math.cos(r)).addScaledVector(f,y*i+n*Math.sin(r))}let w=[],T=[],E=s?.76:i===3?.96:.5;for(let e=0;e<b;e++)w.push(C(e,_,p*1.6)),T.push(C(e,g+p*(s?1.55:r()*1.9),p*E));let D=C(0,g,0);function O(e,t,n,r,i){a.push(e.x,e.y,e.z,t.x,t.y,t.z,n.x,n.y,n.z);let c=(s?2:0)+i;o.push(r,c,r,c,r,c)}for(let e=0;e<b;e++){let t=(e+1)%b,n=.4*S+.6*r();O(w[e],T[e],T[t],n,0),O(w[e],T[t],w[t],n,0),O(T[e],D,T[t],n,1)}}}let m=[1.2,.68,1,1.29,1.53,.86,.66,.95][i],h=[4,7,5,5,4,6,6,3][i];for(let e=0;e<676;e++)s.push(a.length/3),lg(e)>.397?r()<.78&&p(e,r()*ig,3+Math.floor(r()*5),!0):i<4&&lg(e)<.267&&r()<.6&&p(e,r()*ig,2+Math.floor(r()*3),!1);let g=new S;g.setAttribute(`position`,new t(a,3)),g.setAttribute(`uv`,new t(o,2)),g.computeVertexNormals();let _=new y(g,new R({uniforms:n,side:2,vertexShader:pg,fragmentShader:mg+`
      void main(){
        vec3 n=normalize(surface);
        if(dot(eye,n)>0.) n=-n;
        vec3 r=reflect(normalize(eye),n);
        float core=step(1.5,coords.y);
        float tip=coords.y-2.*core;
        float diff=clamp(.6*dot(n,normalize(vec3(-.32,.86,-.53)))+.4,0.,1.);
        float glint=pow(abs(dot(r,normalize(vec3(.9,-.4,.32)))),13.);
        float gleam=smoothstep(.36,.7,abs(r.y));
        float t=coords.x;
        float light=.14+.23*t+.49*diff+.15*tip;
        float sparkle=.5+.5*cos(dot(r, vec3(9.,15.,3.)));
        vec3 mineral=mix(vec3(.14,.19,.29),vec3(.31,.067,.024),layer.x)*light;
        mineral+=vec3(.6,.17,.04)*glint*(.23+layer.x*.57);
        mineral+=vec3(.46,.11,.016)*gleam*tip*.4;
        vec3 crystal=mix(vec3(.1,.059,.043),vec3(.88,.674,.37),light);
        crystal+=vec3(.95,.9,.72)*(glint*.91+tip*.26+gleam*.22);
        crystal+=vec3(.03,.20,.36)*step(.68,t)*gleam;
        crystal+=vec3(.52,.41,.36)*pow(sparkle,5.);
        crystal*=mix(vec3(1.,.65,.18),vec3(1.),layer.z);
        if(world!=2.) {
          mineral=mix(shadowTint,litTint,light*.32);
          mineral+=glowTint*(.27*glint+.16*gleam*tip);
          crystal=mix(shadowTint,litTint,light);
          crystal+=glowTint*(glint*.79+tip*.24+gleam*.24+.4*pow(sparkle,5.));
          crystal+=vec3(.18,.23,.28)*step(.65,t)*gleam;
        }
        vec3 color=mix(mineral,crystal,core);
        float d=length(eye);
        color*=.45+.55*smoothstep(2.,10.,d);
        gl_FragColor=vec4(mix(color,fogColor,smoothstep(5.,69.,d)),1.);
      }`}));return _.frustumCulled=!1,e.add(_),e=>{let t=s[Math.max(0,Math.floor(e)-6)];g.setDrawRange(t,s[Math.floor(e)+rg+4]-t)}}function t_(e,n,r,i){let a=[],o=[],s=new l,c=i===5?16:9;for(let e=0;e<672;e++){cg(e,s);for(let t=0;t<c;t++){let t=ig*r(),n=.85+6.8*Math.sqrt(r());a.push(s.x+n*Math.cos(t),s.y+n*Math.sin(t),-e-r()),o.push(r(),r()**4)}}let u=new S;u.setAttribute(`position`,new t(a,3)),u.setAttribute(`seed`,new t(o,2));let d=new z(u,new R({blending:2,transparent:!0,depthWrite:!1,uniforms:n,vertexShader:`
      attribute vec2 seed;
      varying vec2 shimmer;
      uniform float clock,world;
      uniform vec3 layer;
      void main() {
        vec3 point=position;
        float phase=seed.x*17.+clock*(.4+seed.y);
        point.xy+=.45*vec2(cos(phase),sin(phase));
        if(world>=4.) {
          float swirl=clock*.36+seed.x*6.283;
          point.xy+=vec2(cos(swirl),sin(swirl))*(1.-layer.z);
        }
        vec4 pos=modelViewMatrix*vec4(point,1.);
        float d=max(1.,-pos.z);
        gl_Position=projectionMatrix*pos;
        gl_PointSize=clamp((32.+155.*seed.y)/d,1.7,39.);
        shimmer=vec2((.7+.3*sin(phase*2.))*smoothstep(1.,4.,d)*(1.-smoothstep(24.,54.,d)),seed.y);
      }`,fragmentShader:`
      varying vec2 shimmer;
      uniform vec3 layer,glowTint;
      uniform float world;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;
        if(world==5.) q.x*=1.+4.*layer.x*(1.-layer.y);
        float radius=dot(q,q);
        float glow=.45*exp(-4.*radius)+exp(-30.*radius);
        glow+=shimmer.y*exp(-14.*(abs(q.x)+abs(q.y)))*.49;
        vec3 fire=mix(vec3(1.,.37,.057),vec3(1.,.95,.63),layer.z);
        if(world!=2.) fire=glowTint;
        gl_FragColor=vec4(fire,shimmer.x*glow);
      }`}));return d.frustumCulled=!1,d.renderOrder=2,e.add(d),e=>u.setDrawRange(Math.floor(e)*c,80*c)}function n_(e,n,r){let i=[],a=[],o=new l;for(let e=3;e<668;e+=7+10*r()){cg(e,o);let t=ig*r(),n=Math.cos(t),s=Math.sin(t);function c(e,t){let r=9-t*16,c=e*(.44+t*2.4);i.push(o.x+n*r-s*c,o.y+s*r+n*c,o.z+6*t),a.push(e,t)}c(-1,0),c(-1,1),c(1,1),c(-1,0),c(1,1),c(1,0)}let s=new S;s.setAttribute(`position`,new t(i,3)),s.setAttribute(`uv`,new t(a,2));let c=new y(s,new R({uniforms:n,blending:2,depthWrite:!1,transparent:!0,side:2,forceSinglePass:!0,vertexShader:`
      varying vec2 ray;
      varying float d;
      void main(){
        ray=uv;
        vec4 eye=modelViewMatrix*vec4(position,1.);
        d=-eye.z;
        gl_Position=projectionMatrix*eye;
      }`,fragmentShader:`
      varying vec2 ray;
      varying float d;
      uniform vec3 layer,glowTint;
      uniform float world;
      void main(){
        float beam=exp(-7.*ray.x*ray.x)*(.77+.11*cos(ray.x*24.)+.12*cos(ray.x*49.));
        float path=smoothstep(2.,8.,d)*(1.-smoothstep(27.,60.,d));
        float fade=(1.-ray.y)*(1.-ray.y)*path;
        vec3 tint=mix(vec3(1.,.42,.10),vec3(1.,.91,.69),layer.z);
        if(world!=2.) tint=glowTint;
        gl_FragColor=vec4(tint,beam*fade*(.44+.25*layer.z));
      }`}));c.renderOrder=1,e.add(c)}function r_(e=2){let t=new O,n=new ne(71,1,.1,rg),r=new G;t.background=r;let i=sg(4318+(e-2)*577),a=new l,o=new l,s=new l,c=ug[e]?.map(e=>e.map(e=>{let{r:t,g:n,b:r}=new G(e).convertLinearToSRGB();return new l(t,n,r)})),u=[new l,new l,new l,a],d={basalt:{value:function(e){let t=e?`clouds`:`stone`,n=new K(dg[t]??=fg(512,e),512,512);return n.wrapS=n.wrapT=V,n.magFilter=h,n.minFilter=_,n.generateMipmaps=!0,n.needsUpdate=!0,n}(e>=4)},clock:{value:0},world:{value:e},shadowTint:{value:u[0]},litTint:{value:u[1]},glowTint:{value:u[2]},layer:{value:o},fogColor:{value:a}},f=[_g,e_,t_].map(n=>n(t,d,i,e));n_(t,d,i);function p(e,t,i,l=0,p=0,m=!1){let h=ng*ag(e);for(let e of f)e(h);let g=lg(h),_=og(.047,.09,g),v=og(.247,.287,g),y=og(.39,.427,g);if(o.set(_,v,y),c)for(let e=0;e<u.length;e++)u[e].copy(c[0][e]).lerp(c[1][e],_).lerp(c[2][e],v).lerp(c[3][e],y);else a.set(.77+.21*_,.36+.045*_+.28*v+.19*y,.18-.094*_+.1*v+.48*y);r.setRGB(a.x,a.y,a.z).convertSRGBToLinear(),d.clock.value=m?0:t,n.aspect!==i&&(n.aspect=i,n.fov=71+16*ag(1.1-i),n.updateProjectionMatrix()),cg(h,n.position),cg(h+18,s),n.position.x+=l*1.15,n.position.y+=p*1.05,s.x+=l*2.65,s.y+=p*2.25,n.lookAt(s),m||n.rotateZ(.044*Math.sin(h*.062)-l*.07)}return p(0,0,1),{scene:t,camera:n,update:p}}var i_=[0,.07,.27,.41,.5],a_=[`Crust`,`Mantle`,`Outer core`,`Inner core`],o_=[`Crust`,`Upper mantle`,`Lower mantle`,`Iron core`],s_=[`Clouds`,`Hydrogen`,`Metallic H`,`Diffuse core`],c_=[`Methane haze`,`Gas envelope`,`Fluid mantle`,`Rocky core`],l_=[{names:a_,depths:[0,35,410,1440,2440]},{names:o_,depths:[0,30,700,3e3,6052]},{names:a_,depths:[0,35,2890,5150,6371]},{names:o_,depths:[0,50,1100,1700,3390]},{names:s_,depths:[0,150,14e3,42e3,69911]},{names:s_,depths:[0,300,25e3,35e3,58232]},{names:c_,depths:[0,100,5e3,2e4,25362]},{names:c_,depths:[0,120,4e3,19e3,24622]}];function u_(e,t){let{names:n,depths:r}=l_[e],i=Math.max(0,Math.min(t,1-t)),a=0;for(;a+1<n.length&&i+2**-52>=i_[a+1];)a++;let o=i-i_[a],s=o<2**-52?0:o/(i_[a+1]-i_[a]),c=r[a]+s*(r[a+1]-r[a]);return{name:n[a],depth:c}}var{clamp:d_,lerp:f_,smoothstep:p_}=a,m_=432,h_=433,g_=7,__={0:[[-.39,.227,-1],[.32,.151,-1]],1:[[.37,.24,-1],[-.42,.17,-1]],3:[[-.14,.092,-1],[.17,.115,-1]]};function e1(e){return()=>(e=Math.imul(e,1664525)+0x3c6ef35f>>>0)/4294967296}function t1(){let e=e1(89371),t=65536,n=new Float32Array(t);for(let t=32,r=.54;t>=1;t/=2,r*=.59){let i=256/t,a=Float32Array.from({length:i*i},()=>e()-.5);for(let e=0;e<256;e++){let o=Math.floor(e/t)*i,s=(o+i)%a.length,c=p_(e%t,0,t);for(let l=0;l<256;l++){let u=Math.floor(l/t),d=(u+1)%i,f=p_(l%t,0,t);n[e*256+l]+=r*f_(f_(a[o+u],a[o+d],f),f_(a[s+u],a[s+d],f),c)}}}let r=new Uint8Array(t*4),i=e=>d_(Math.round(255*(.5+e)),0,255);for(let e=0;e<t;e++){let a=e%256;r[4*e]=i(n[e]),r[4*e+1]=i(n[(e+9867)%t]),r[4*e+2]=i((n[e-a+(a+1)%256]-n[e])*4),r[4*e+3]=i((n[(e+256)%t]-n[e])*4)}let a=new K(r,256,256);return a.wrapS=a.wrapT=V,a.generateMipmaps=!0,a.magFilter=h,a.minFilter=_,a.needsUpdate=!0,a}function n1(e,t,n,r){let i=n?[[104,-243,298],[-156,-21,126],[261,4,51],[-99,-678,295]]:[[-21,-120,195],[208,-186,95],[-237,-339,123],[76,-690,352]];for(let e=0;e<440;e++){let e=(r()-.5)*3e3,t=(r()-.5)*3e3,n=15+r()**3*175;(Math.hypot(e,t+146)>310+n||n<44&&Math.hypot(e,t-175)>n)&&i.push([e,t,n])}let a=e=>d_(Math.round(e/g_+m_/2),0,m_);for(let[n,o,s]of i){let i=Math.min(72,.37*s),c=r()*1.7+.5;for(let r=a(o-1.6*s);r<=a(o+1.6*s);r++){let l=((r-m_/2)*g_-o)/s;for(let o=a(n-1.6*s);o<=a(n+1.6*s);o++){let a=((o-m_/2)*g_-n)/s,u=r*h_+o,d=Math.sqrt(a*a+l*l)+(t[u]-.5)*.047;if(d>1.6)continue;let f=Math.exp(-((d-1)**2)*64),p=1-p_(d,.22,.99),m=s>135?.35*(1-p_(d,.035,.25)):0;e[u]+=i*(.38*f-.86*p+m),t[u]+=(.24*f-.13*p)*c}}}}function r1(e,t,n,r){let i=new k(m_*g_,m_*g_,m_,m_);i.rotateX(-Math.PI/2);let a=i.attributes.position,o=new Float32Array(a.count),s=new Float32Array(a.count),c=new Float32Array(a.count),l=new _m({random:n}),u=(e,t,n)=>l.noise(e/n+7,t/n+4),d=t?[[171,-482,209,352],[-204,-789,327,506],[-500,-46,129,243]]:[[-128,-557,264,458],[423,-764,163,340],[590,153,247,374]],f=t?[[-210,-372,108,206],[-341,-677,155,236],[307,-401,87,167],[398,-621,160,262],[-41,-598,47,131]]:[[256,-418,119,214],[410,-678,189,283],[-326,-539,117,188],[-218,-335,51,119],[78,-679,56,136]],p=e=>e+Math.sign(e)*Math.max(0,Math.abs(e)-1400)**2*.248;for(let n=0;n<a.count;n++){let r=p(a.getX(n)),i=p(a.getZ(n)),c=u(r,i,389),l=u(r,i,141),m=u(r,i,59),h=u(r,i,24),g=Math.sqrt(r*r+i*i),_=p_(g,660,1580),v=1-Math.abs(l),y=m*4.2+h*2,b,x;if(e===0){b=117+13*c+8*l+y+1.35*u(r,i,15);let e=1-Math.abs(u(r,i,310));b+=(62*e+34*v+49*c+12*m)*p_(g,t?355:456,1030),x=.51+.23*m+.17*l+.23*h}else if(e===1){let e=41*Math.sin(.012*i)+18*Math.sin(.026*i)+5*m,t=d[0][0]*p_(-i,0,-d[0][1]),n=Math.abs(r-t-e*p_(i,-500,-145)),a=p_(n,38,282);b=27+4*c+2*l+y*.38+a*(18+55*v+28*c+y*2),b+=_*(52+64*v+41*c),x=(20+9*m-n)*.083+.47;for(let[e,t,n,a]of d){let o=r-e,s=i-t,c=(Math.sqrt(o*o+s*s)+y+6*l)/a;if(c>1.12)continue;let u=Math.max(0,1-c),d=1-p_(c,.068,.14),f=Math.sin(13*Math.atan2(s,o)+2.6*l+.8*m),p=29+n*(Math.min(.86,u**1.46)-.24*d)+u*(15*l+7*m+6*f+h*3);b=f_(b,p,1-p_(c,.61,1.08));let g=(f+.95)*-3+.8+.35*m;x=Math.max(x,1.6*d,g*p_(u,.26,.64))}b-=d_(x,0,1)*5}else{let e=p_(Math.abs(r+43*c),119,555),t=.047*i+.012*r+1.2*u(r,i,184)+.21*m,n=1-Math.abs(Math.sin(t*.5));b=27+15*c+5*l+(14+9*c)*n**1.7+y*.22,b+=(e+.85*_)*(47*v+21*c+y*1.1),b+=_*(73+75*u(r,i,516)),x=0;for(let[e,t,n,a]of f){let o=Math.hypot(r-e,(i-t)*1.08)/n;if(o>1.97)continue;let s=o+(10*l+5*m+2*h)/n,c=a*(.25*(1-p_(s,.79,1.67))+.2*(1-p_(s,.78,.96))+.42*(1-p_(s,.61,.72))+.13*(1-p_(s,.46,.56)))+40+9*l+y*.68;b=Math.max(b,f_(b,c,1-p_(s,1.11,1.7))),x=Math.max(x,1-p_(s,.82,1.44))}}o[n]=f_(b,156+68*c,p_(g,1460,2140)),s[n]=x,a.setXYZ(n,r,b,i)}e===0&&n1(o,s,t,n);for(let e=0;e<o.length;e++)o[e]=d_(o[e],9,354),a.setY(e,o[e]);for(let e=1;e<m_;e++)for(let t=1;t<m_;t++){let n=e*h_+t,i=0;for(let a=1.7;a<166;a+=1+a*.14){let s=Math.round(t+r.x*a),c=Math.round(e+r.z*a);if(s<0||s>m_||c<0||c>m_)break;let l=(o[c*h_+s]-o[n])/(a*g_);i=Math.max(i,p_(l,r.y-.04,r.y+.09))}c[n]=i}return i.computeVertexNormals(),i.setAttribute(`feature`,new N(s,1)),i.setAttribute(`shadow`,new N(c,1)),{geometry:i,terrainHeight:function(e,t){let n=d_(e/g_+m_/2,0,431.999),r=d_(t/g_+m_/2,0,431.999),i=Math.floor(n),a=Math.floor(r),s=i+h_*a,c=n-i,l=r-a;return c+l<=1?o[s]*(1-c-l)+o[s+1]*c+o[s+h_]*l:o[s+h_+1]*(c+l-1)+o[s+1]*(1-l)+o[s+h_]*(1-c)},shadow:c,features:s,volcanoes:d}}var i1=`
  uniform vec3 sun;
  uniform sampler2D field;
  uniform float time;
  const float side = FAR_SIDE == 1 ? 1. : 0.;
  vec3 horizon(vec3 view) {
    float d = length(view-sun);
    #if PLANET==0
      return vec3(.011,.014,.021);
    #elif PLANET==1
      return mix(vec3(.95,.50,.132),vec3(.76,.226,.058),side)+vec3(.18,.22,.17)*exp(-d*2.);
    #else
      vec3 dust = mix(vec3(.985,.629,.403),vec3(.89,.432,.342),side);
      return mix(dust,vec3(.73,.841,.916),.96*exp(-3.25*d*d));
    #endif
  }
`,a1=`
  ${i1}
  varying vec3 ray;

  float hash(vec2 p) {
    vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }

  float stars(vec2 p) {
    vec2 g = floor(p);
    float shade = hash(g);
    vec2 center = .1+.8*vec2(hash(g+.9),hash(g+.41));
    float d = length(fract(p)-center);
    return smoothstep(.972,1.,shade)*exp(-d*d*18.);
  }

  vec3 moon(vec3 color, vec3 view, vec3 center, float radius) {
    vec3 p = (view-normalize(center))/radius;
    if (length(p)>1.59) return color;
    vec2 q = vec2(p.x*.86-p.y*.42,p.y*1.29+p.x*.48);
    float n = texture2D(field,q*.27).r;
    float edge = length(q) + (n-.5)*.29;
    vec3 norm = vec3(q,sqrt(max(0.,1.-dot(q,q))));
    float illumination = max(0.,dot(norm,normalize(vec3(-sign(center.x),-.48,.24))));
    vec3 rock = vec3(.265,.216,.228)+vec3(.58,.46,.34)*illumination*(.58+n*.7);
    return mix(color,rock,(1.-smoothstep(.92,1.01,edge))*.83);
  }

  void main() {
    vec3 view=normalize(ray);
    float d=length(view-sun);
    float y=max(0.,view.y);
    vec3 color=horizon(view);
    #if PLANET==0
      vec2 uv = vec2(atan(view.x,-view.z),asin(clamp(view.y,-1.,1.)));
      float points = stars(uv*207.)*.79 + stars(uv*101.)*.57;
      color += vec3(.81,.89,1.)*points*smoothstep(-.025,.13,y);
      color += vec3(.62,.69,.84)*(.11*exp(-5.*d)+.51*exp(-16.*d));
      float phase = atan(view.y-sun.y,view.x-sun.x);
      float streak = pow(abs(cos(phase*3.+.42)),92.)*.7 + pow(abs(sin(phase*4.)),190.)*.38;
      color += vec3(1.,.78,.52)*(streak*exp(-12.*d)+.63*exp(-32.*d));
      color = mix(color,vec3(1.,.996,.955),1.-smoothstep(.028,.030,d));
    #elif PLANET==1
      // Low, wind-sheared sulfur clouds, lit through the thinner parts.
      vec2 uv=view.xz/(y+.24)*.15+time*vec2(.0013,-.0005)+cameraPosition.xz*.000038;
      vec2 warp=texture2D(field,uv*.46).rg-.5;
      vec4 storm=texture2D(field,uv+warp*.103);
      vec2 detail=texture2D(field,uv*3.33+warp*.28+time*.0022).rg;
      float f=storm.r*.67+detail.r*.28+detail.g*.17;
      vec3 cloud=mix(vec3(.21,.069,.053),vec3(.73,.36,.071),smoothstep(.18,.83,f));
      cloud += vec3(.24,.12,.032)*max(0.,storm.b-.56);
      float open=smoothstep(.39,.81,f);
      vec3 gold=vec3(1.,.645,.22)*exp(-3.23*d)*(.5+open);
      color=mix(color,cloud+gold,1.-exp(-6.*y));
      color+=vec3(1.,.75,.37)*exp(-10.*d)*(.51+open);
      color+=vec3(1.,.85,.48)*(.34+.6*open)*(1.-smoothstep(.012,.045,d));
    #else
      vec3 high = mix(vec3(.35,.222,.257),vec3(.166,.144,.258),side);
      vec3 mid = mix(vec3(.83,.409,.253),vec3(.59,.237,.242),side);
      vec3 sky=mix(mid,high,smoothstep(.13,.93,y));
      sky=mix(sky,vec3(.38,.69,.926),.85*exp(-4.*d*d));
      color=mix(color,sky,1.-exp(-6.1*y));
      vec2 uv=view.xz/(y+.21)*vec2(.095,.25)+time*.00053;
      float ice=texture2D(field,uv).g*.74+texture2D(field,uv*2.5).r*.26;
      color+=vec3(.97,.78,.72)*smoothstep(.53,.87,ice)*.125*smoothstep(.01,.21,y);
      color+=vec3(.41,.62,.86)*(.37*exp(-5.7*d)+.54*exp(-34.*d));
      color=mix(color,vec3(1.,.985,.923),1.-smoothstep(.011,.014,d));
      float direction = 1.-2.*side;
      color=moon(color,view,vec3(.236*direction,.239,-1.),.018);
      color=moon(color,view,vec3(.069*direction,.278,-1.),.008);
    #endif
    gl_FragColor = vec4(color,1.);
  }
`,o1=`
  varying vec3 p,n;
  varying float materialBand,occlusion,shade;
  #ifndef USE_INSTANCING
    attribute float feature,shadow;
  #endif
  void main() {
    #ifdef USE_INSTANCING
      p=(instanceMatrix*vec4(position,1.)).xyz;
      n=normalize(mat3(instanceMatrix)*normal);
      occlusion=instanceColor.r;
      materialBand=instanceColor.g;
      shade=instanceColor.b*(.65+.27*position.y);
    #else
      p=position;
      n=normal;
      materialBand=feature;
      occlusion=shadow;
      shade=1.;
    #endif
    gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
  }
`,s1=`
  ${i1}
  varying vec3 p,n;
  varying float materialBand,occlusion,shade;
  void main() {
    vec3 delta=p-cameraPosition;
    float range=length(delta);
    vec3 view=normalize(delta);
    vec2 st=p.xz+p.y*vec2(.49,-.68);
    vec4 field1=texture2D(field,st*.00269);
    vec4 grit=texture2D(field,(p.xz+p.y*vec2(-.84,.55))*.032);
    vec4 dust=texture2D(field,st*.158);
    float rough=field1.g*.38+grit.r*.35+dust.g*.27-.5;
    vec2 bump=(grit.ba-.5)*.44 + (dust.ba-.5)*.32;
    vec3 N=normalize(n+vec3(bump.x,0.,bump.y));
    float slope=1.-N.y;
    float light=max(0.,dot(N,sun))*(1.-occlusion*.96);
    float fresnel=1.-clamp(dot(-view,N),0.,1.);
    vec3 color;
    #if PLANET==0
      // Bare, porous regolith has a sharp light / shadow boundary.
      vec3 silicate=mix(vec3(.495,.453,.408),vec3(.58,.619,.681),side);
      float ejecta=clamp(.63+materialBand*.69+rough*.79,.42,1.36);
      float reflectance=.34+.8*sqrt(light);
      float key=reflectance*smoothstep(.003,.14,light);
      color=silicate*ejecta*(vec3(.161,.186,.224)+vec3(1.12,1.063,1.)*key)*shade;
      color+=vec3(.081,.093,.118)*fresnel*(1.-occlusion);
      color+=vec3(.45,.39,.35)*exp(-length(view-sun)*9.);
      color*=1.+.43*rough;
    #elif PLANET==1
      vec3 basalt=mix(vec3(.155,.053,.043),vec3(.408,.173,.057),field1.g+rough);
      color=basalt*shade*(vec3(.85,.63,.39)+vec3(1.09,1.04,.79)*light);
      color+=vec3(.26,.117,.037)*fresnel*.47;
      #ifndef BOULDER
        vec2 flow=texture2D(field,p.xz*.007 + vec2(time*.0018,-time*.004)).rg;
        float depth=materialBand+(grit.r-.5)*.86+(field1.r-.5)*.39;
        float lava=smoothstep(.12,.69,depth);
        float heat=clamp(flow.r*.8+flow.g*.45+rough*.6,.04,1.);
        float crack=1.-smoothstep(.007,.069,abs(flow.r-.44));
        vec3 molten=vec3(1.52,.12+heat*heat*.74,.018+.17*heat*heat);
        float crust=1.-smoothstep(.27,.49,heat+.13*crack);
        color=mix(color,mix(molten,vec3(.26,.056,.016),crust),lava);
        color+=vec3(.41,.093,.014)*smoothstep(-.53,.69,depth)*(.65+flow.g);
        color+=vec3(1.,.233,.019)*crack*smoothstep(.46,.95,flow.g)*.68;
      #endif
      float mist = range*.00163;
      color=mix(color,horizon(view),1.-exp(-mist*(.53+mist*.65)));
    #else
      float strata=p.y+sin(p.x*.051)*.63+field1.r*3.4+rough*1.97;
      float bands=.081*sin(strata*.48)+.045*sin(strata*2.1)+.061*sin(strata*.215);
      vec3 stone=mix(vec3(.515,.163,.071),vec3(.84,.42,.204),.53+bands*2.2+rough);
      float angle=.82*p.x+1.51*p.z+field1.g*16.+grit.g*2.;
      float ripple=.046*sin(angle)*(1.-smoothstep(50.,260.,range));
      vec3 sand=mix(vec3(.698,.294,.151),vec3(.986,.607,.351),field1.r+rough*.73+ripple);
      vec3 base=mix(sand,stone,clamp(slope*2.5+materialBand*.79,0.,1.));
      color=base*shade*(vec3(.761,.628,.681)+light*vec3(1.21,1.13,1.));
      color+=vec3(.091,.051,.063)*(1.-light)+.024*fresnel;
      color*=1.+rough*.44;
      float mist=range*.000995;
      color=mix(color,horizon(view),1.-exp(-mist*(.41+mist*.59)));
    #endif
    gl_FragColor=vec4(color,1.);
  }
`;function c1(e,t,n,r,a){let s=2500,c=new i(1),u=new o(c,r,s),d=new v,f=new l,p=new G,m=0;for(let e=0;e<3e3&&m<s;e++){let e=n()<.48?440:1480,r=(n()*2-1)*e,i=(n()*2-1)*e,o=.44+4.9*n()**3;for(let e=0;e<8&&m<s;e++){let s=r+(n()-.5)*e*12,c=i+(n()-.5)*e*12,l=d_(Math.round(c/g_)+m_/2,0,m_)*h_+d_(Math.round(s/g_)+m_/2,0,m_);if(a===1&&t.features[l]>.28)continue;let h=t.terrainHeight(s,c),g=o*(1-e*.1);d.makeRotationY(n()*Math.PI*2),d.scale(f.set(g*(.71+n()),g*(.62+n()*.59),g)),d.setPosition(s,h+g*.17,c),u.setMatrixAt(m,d),u.setColorAt(m,p.setRGB(t.shadow[l],a===0?n():1,.74+n()*.56)),m++}}u.count=m,e.add(u)}function l1(e,t,n){let r=new R({uniforms:n,transparent:!0,depthWrite:!1,side:2,vertexShader:`
      varying vec2 st;
      varying float dist;
      void main() {
        st=uv;
        vec3 center=modelMatrix[3].xyz;
        vec3 toward=normalize(cameraPosition-center);
        vec3 right=normalize(vec3(toward.z,0.,-toward.x)+vec3(.00001));
        vec3 p=center+vec3(83.*uv.y*uv.y,position.y,29.*uv.y)+right*position.x;
        dist=length(cameraPosition-p);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }
    `,fragmentShader:`
      uniform sampler2D field;
      uniform float time;
      varying vec2 st;
      varying float dist;
      void main() {
        vec2 flow=st*vec2(.48,.29)-vec2(.003,.011)*time;
        vec2 warp=texture2D(field,flow).rg-.5;
        float puff=texture2D(field,flow*2.9+warp*.089).r;
        float width=(.09+.22*st.y)*(.67+puff*.61);
        float edge=abs(st.x-.5+warp.x*.15);
        float density=(1.-smoothstep(width*.14,width,edge))*(1.-smoothstep(.21,1.,st.y));
        density*=smoothstep(12.,90.,dist)*smoothstep(.08,.64,puff+warp.y*.57);
        vec3 ash=mix(vec3(.171,.069,.052),vec3(.659,.333,.125),puff);
        vec3 color=mix(vec3(1.,.371,.074),ash,smoothstep(0.,.43,st.y));
        gl_FragColor=vec4(color,.83*density*exp(-dist*.00068));
      }
    `});r.forceSinglePass=!0;let i=new k(416,343,1,10).translate(0,171.5,0);for(let[n,a]of t.volcanoes){let o=new y(i,r);o.position.set(n,t.terrainHeight(n,a)-3,a),o.frustumCulled=!1,e.add(o)}}function u1(e,t=!1){let n=new O,r=e1(283+e*934+(t?741:0)),i=new l(...__[e][+!!t]).normalize(),a=r1(e,t,r,i),o={sun:{value:i},time:{value:0},field:{value:t1()}},s={PLANET:e,FAR_SIDE:+!!t},c=new R({uniforms:o,defines:s,vertexShader:o1,fragmentShader:s1});n.add(new y(a.geometry,c)),c1(n,a,r,e===1?new R({uniforms:o,defines:{...s,BOULDER:1},vertexShader:o1,fragmentShader:s1}):c,e),e===1&&l1(n,a,o);let u=new y(new x(1,32,16),new R({uniforms:o,defines:s,depthWrite:!1,side:1,fragmentShader:a1,vertexShader:`
      varying vec3 ray;
      void main() {
        ray=position;
        gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
      }
    `}));return u.frustumCulled=!1,u.renderOrder=1e3,n.add(u),{scene:n,terrainHeight:a.terrainHeight,update(e,t,n){o.time.value=n?0:t}}}var d1={4:{sky:3546939,haze:0xffb578,glow:0xffbe68,light:0xffebca,mid:0xcf7849,shadow:5581362,eye:0xb32f17,height:1,wind:.8,sun:[-.346,.164],banks:[[-348,-299,362,321],[361,-495,459,391],[-184,-61,204,143],[270,-36,206,117],[-81,-760,387,153]]},5:{sky:2696516,haze:0xffcc8c,glow:0xffdc81,light:0xfff1c4,mid:0xd9a660,shadow:6438969,eye:9520422,height:.72,wind:.53,sun:[-.45,.111],banks:[[-460,-375,390,261],[-120,-570,436,156],[255,-684,502,110],[271,-144,321,213],[135,-28,119,72]]},6:{sky:600131,haze:9430502,glow:9366783,light:0xe0ffff,mid:5356490,shadow:1393512,eye:680319,height:.58,wind:.42,sun:[.49,.087],banks:[[-314,-435,574,160,48],[-151,-30,184,88,21],[154,-712,668,102,64],[358,-200,262,176,25],[96,-312,278,103]]},7:{sky:460838,haze:5336010,glow:8103935,light:0xc6e2ff,mid:3365582,shadow:1118018,eye:528190,height:1.17,wind:1.42,sun:[.104,.052],banks:[[-496,-521,468,236],[-212,-697,284,366],[329,-357,318,442],[184,-93,215,196],[-26,-918,342,108]]}};function f1(e){return()=>(e=e*16807%0x7fffffff)/0x7fffffff}var p1=e=>e*e*(3-2*e),m1=e=>Math.max(0,Math.min(255,e*255));function h1(){let e=f1(7227),t=new Float32Array(262144);for(let n=64,r=.56;n>=2;n/=2,r*=.57){let i=512/n,a=Float32Array.from({length:i*i},()=>e()-.5);for(let e=0;e<512;e++){let o=Math.floor(e/n),s=o*i,c=(o+1)%i*i,l=p1(e%n/n);for(let o=0;o<512;o++){let u=Math.floor(o/n),d=(u+1)%i,f=p1(o%n/n);t[e*512+o]+=r*((1-l)*((1-f)*a[s+u]+f*a[s+d])+l*((1-f)*a[c+u]+f*a[c+d]))}}}let n=new Uint8Array(1048576);for(let e=0;e<262144;e++){let r=e%512,i=e-r;n[4*e]=m1(.5+t[e]),n[4*e+1]=m1(.5+t[(e+109756)%262144]),n[4*e+2]=m1(.5+5*(t[i+(r+2)%512]-t[i+(r+512-2)%512])),n[4*e+3]=m1(.5+5*(t[(e+1024)%262144]-t[(e+262144-1024)%262144]))}let r=new K(n,512,512);return r.wrapS=r.wrapT=V,r.magFilter=h,r.minFilter=_,r.generateMipmaps=r.needsUpdate=!0,r}function g1(e){let t=4096,n=f1(e),r=new Float32Array(64**3);for(let e=0;e<65;e++){let e=12+n()*40,i=12+n()*40,a=1-Math.hypot(e-32,i-32)/40,o=11+n()**2*a*40,s=6+n()*10;for(let n=Math.max(0,Math.floor(i-s));n<Math.min(64,i+s);n++)for(let a=Math.max(0,Math.floor(o-s));a<Math.min(64,o+s);a++)for(let c=Math.max(0,Math.floor(e-s));c<Math.min(64,e+s);c++){let l=n*t+a*64+c,u=((e-c)**2+(o-a)**2+(i-n)**2)/(s*s);r[l]=Math.max(r[l],1-u)}}let i=new Float32Array(64**3);for(let e=8,r=.63;e>=2;e/=2,r*=.6){let a=1+64/e,o=a*a,s=Float32Array.from({length:a**3},()=>n()-.5);for(let n=0;n<64;n++)for(let c=0;c<64;c++){let l=Math.floor(n/e)*o+Math.floor(c/e)*a,u=p1(c%e/e),d=p1(n%e/e);for(let f=0;f<64;f++){let p=l+Math.floor(f/e),m=p+a,h=p+o,g=m+o,_=p1(f%e/e);i[n*t+c*64+f]+=r*((1-d)*((1-u)*(s[p]*(1-_)+s[p+1]*_)+u*(s[m]*(1-_)+s[m+1]*_))+d*((1-u)*(s[h]*(1-_)+s[h+1]*_)+u*(s[g]*(1-_)+s[g+1]*_)))}}}let a=new Uint8Array(64**3*2);for(let e=0;e<64;e++)for(let n=0;n<64;n++)for(let o=0;o<64;o++){let s=e*t+n*64+o,c=Math.min(1,o/6,n/6,e/6,(63-o)/6,(63-n)/6,(63-e)/6);r[s]=Math.max(0,r[s]*(1+i[s]*.65)+i[s]*.69-.21)*c,a[2*s]=m1(r[s])}for(let e=0;e<64;e++)for(let n=0;n<64;n++)for(let o=0;o<64;o++){let s=e*t+n*64+o,c=0;for(let t=2;t<30&&o>=t&&n+t<64&&e>=t;t+=3)c+=r[s+t*-4033];a[2*s+1]=m1(.09+.82*Math.exp(-c*.64)+n*.003+i[s]*.41)}let o=new A(a,64,64,64);return o.format=b,o.magFilter=o.minFilter=h,o.needsUpdate=!0,o}var _1,e0=`
  uniform vec3 sky, haze, glow, lightColor, mid, shade, eyeColor, sun;
  uniform vec2 eye;
  uniform float time, flash, hemisphere;
  uniform sampler2D wind;
  vec3 samples(float value) {
    return mix(mix(shade, mid, smoothstep(.0,.66,value)), lightColor, smoothstep(.43,1.,value));
  }
  vec3 fogColor(vec3 direction) {
    return haze + glow * .48 * exp(-length(direction-sun)*4.);
  }
`,t0=`
  ${e0}
  varying vec3 ray;
  void main() {
    vec3 d=normalize(ray);
    float y=max(.0,d.y);
    vec3 color=mix(fogColor(d),sky,1.-exp(-4.2*y));
    float delta=length(d-sun);
    float sunGlow=exp(-delta*7.);
    #if PLANET==5
      // Perspective of an inclined ring system, including the Cassini gap.
      float radius=d.y-.17*d.x*hemisphere+.64+.866*d.z;
      float t=radius*5.3+.5;
      float grain=.65+.1*sin(t*125.)+.05*cos(t*310.);
      float band=mix(.52,1.,smoothstep(.17,.22,t))*(1.-.37*smoothstep(.58,.65,t));
      float division=smoothstep(.004,.017,abs(t-.64));
      float ring=smoothstep(.005,.018,t)*(1.-smoothstep(.97,.989,t))*division;
      color=mix(color,vec3(1.,.92,.72),ring*band*grain*smoothstep(.02,.16,y));
    #endif
    #if PLANET==6
      // Translucent folds of polar light, at different apparent heights.
      float w=d.x+.37*d.z+time*.007;
      float curtain=texture2D(wind, vec2(w*.87, .23+y*.019)).r;
      float edge=.19+.065*sin(7.*w)+.041*sin(13.*w)+curtain*.045;
      color+=vec3(.11,1.,.58)*smoothstep(-.027,.01,y-edge)
        *exp(-max(0.,y-edge)*10.)*(.19+curtain*.85);
      color+=vec3(.19,.16,.41)*exp(-abs(y-edge-.09)*21.)*curtain;
    #endif
    vec2 uv=(d.xz/(y+.125)+cameraPosition.xz*.00012)*vec2(.054,.21);
    uv.x+=time*.0019;
    vec2 curl=texture2D(wind,uv*.61).rg-.5;
    float streak=texture2D(wind,uv+curl*.105).g;
    streak+=texture2D(wind,uv*3.5).r*.22;
    color=mix(color,lightColor,smoothstep(.59,1.,streak)*.38*smoothstep(.01,.13,y));
    color+=glow*(sunGlow*.76+exp(-delta*36.));
    color=mix(color,vec3(1.),1.-smoothstep(.013,.016,delta));
    color+=vec3(.37,.49,.91)*flash*exp(-3.*length(d-vec3(.48,.22,-.86)));
    gl_FragColor=vec4(color,1.);
  }
`,n0=`
  ${e0}
  varying vec3 p;
  void main() {
    vec2 plane=p.xz;
    #if PLANET==5 || PLANET==6
      // A low, wavelike jet stream on Saturn, a softer polar drift on Uranus.
      float wave=plane.y+57.*sin(plane.x*.008*hemisphere+.54+time*.01)
                 +19.*sin(plane.x*.016+plane.y*.007);
      vec2 uv=vec2(plane.x*.00026+time*.0024,wave*.0013);
      vec2 shift=texture2D(wind,uv*.66).rg-.5;
      vec4 layer=texture2D(wind,uv+shift*.109);
      float billow=texture2D(wind,uv*3.3+layer.rg*.137+time*.001).g;
      float latitude=wave*.036+shift.y*2.+layer.r*2.;
      #if PLANET==5
        float bands=.13*sin(latitude)+.052*cos(latitude*3.6)+.024*sin(latitude*7.1);
        float density=.39+.36*layer.r+.19*billow+.09*(layer.a-layer.b)+bands;
        vec3 color=samples(density)+glow*.045;
      #else
        float density=.35+.48*layer.r+.095*billow+.041*cos(latitude*.44);
        vec3 color=mix(samples(density),haze,.38);
      #endif
    #else
      vec2 delta=(plane-eye)*vec2(.0046,.0067);
      #if PLANET==7
        delta=mat2(.96,.28,-.28,.96)*delta;
        delta*=vec2(1.22,.93);
      #endif
      float r=length(delta);
      float vortex=exp(-r*r*.61);
      float theta=hemisphere*(5.8*vortex+.028*time);
      float c=cos(theta),s=sin(theta);
      vec2 whirl=mat2(c,-s,s,c)*delta;
      vec2 p0=plane*vec2(.00032,.00091) + vec2(.002*time,0.);
      vec2 uv=mix(p0,whirl*.165,1.-smoothstep(1.8,3.3,r));
      vec2 shift=texture2D(wind,uv*.74).rg-.5;
      uv+=shift*.128;
      vec4 large=texture2D(wind,uv);
      vec4 white=texture2D(wind,uv*3.77+large.rg*.086+time*.0015);
      vec4 detail=texture2D(wind,uv*13.3+white.gr*.067);
      float latitude=plane.y*.022+large.g*3.+shift.y*4.;
      float belt=sin(latitude)*.12+sin(latitude*3.2)*.053;
      float ridges=sin(23.*r+shift.y*5.+whirl.x*6.+large.g*3.);
      float density=.14+.48*large.r+.26*white.r+.21*detail.g
        +.11*(white.a-white.b)+.14*(large.a-large.b);
      density+=mix(belt,.14*ridges,smoothstep(.05,.8,vortex));
      vec3 color=samples(density);
      float storm=1.-smoothstep(.4,1.22,r+shift.y*.35+white.g*.18);
      color=mix(color,eyeColor*(.56+density),storm*.84);
      color+=lightColor*(.15+white.g*.27)*exp(-abs(r-1.05+shift.y*.23)*10.);
    #endif
    vec3 view=p-cameraPosition;
    color+=flash*vec3(.45,.51,.94)*exp(-length(plane-vec2(310.,-420.))*.005);
    color=mix(color,fogColor(normalize(view)),smoothstep(140.,2010.,length(view)));
    gl_FragColor=vec4(color,1.);
  }
`,r0=`
  ${e0}
  uniform highp sampler3D vapor;
  uniform vec3 volumeSize, center;
  varying vec3 point;
  void main() {
    vec3 fromEye=point-cameraPosition;
    vec3 dir=normalize(fromEye);
    vec3 origin=(cameraPosition-center)/volumeSize;
    vec3 line=dir/volumeSize;
    vec3 ta=(-.5-origin)/line, tb=(.5-origin)/line;
    vec3 lo=min(ta,tb), hi=max(ta,tb);
    float enter=max(0.,max(lo.x,max(lo.y,lo.z)));
    float leave=min(hi.x,min(hi.y,hi.z));
    // Only the part of a thermal above the cloud deck is visible. The rear
    // face of its proxy box may be entirely hidden underneath that deck.
    if (dir.y < -.001) leave=min(leave,max(0.,cameraPosition.y-19.)/-dir.y);
    if (leave<=enter || enter>2200.) discard;
    float segment=(leave-enter)/13.;
    vec3 stepRay=segment*line;
    vec3 start=origin+line*enter;
    vec3 midpoint=start+stepRay*6.5;
    vec2 uv=midpoint.xy+midpoint.zy*vec2(.72,.19);
    vec2 drift=texture2D(wind,uv*.8+time*.0025).rg-.5;
    vec2 wisp=texture2D(wind,uv*3.8-drift*.08).rg-.5;
    vec3 at=start+.5+stepRay*(.5+wisp.x*.55)+vec3(drift*.045+wisp*.018,0.);
    float opacity=0., lit=0.;
    float thickness=min(1.,length(stepRay)*5.7);
    for(int i=0;i<13;i++) {
      vec2 cloud=texture(vapor,at).rg;
      float amount=clamp(cloud.r*(1.+wisp.y*.34)*thickness,0.,1.)*(1.-opacity);
      lit+=amount*cloud.g;
      opacity+=amount;
      at+=stepRay;
    }
    float brightness=lit/max(.001,opacity);
    vec3 color=samples(.2+.79*brightness+wisp.x*.139);
    float scatter=exp(-length(dir-sun)*3.4);
    color+=glow*(scatter*.57+.12)*(1.-opacity*.72);
    color+=flash*vec3(.49,.6,1.)*exp(-length(center.xz-vec2(310.,-420.))*.003);
    float fog=smoothstep(0.,2000.,enter);
    color=mix(color,fogColor(dir),fog);
    gl_FragColor=vec4(color,opacity*(1.-smoothstep(1500.,2200.,enter)));
  }
`;function i0(e,t=!1){let n=d1[e],r=t?-1:1,i=new O,a=f1(e*941+r*106);_1??={noise:h1(),volumes:[g1(4093),g1(7767),g1(1272)]};let o=e=>({value:new G(e).convertLinearToSRGB()}),c={sky:o(n.sky),haze:o(n.haze),glow:o(n.glow),lightColor:o(n.light),mid:o(n.mid),shade:o(n.shadow),eyeColor:o(n.eye),sun:{value:new l(n.sun[0]*r,n.sun[1],-1).normalize()},eye:{value:e===7?new s(-125*r,-188):new s(115*r,-181)},hemisphere:{value:r},time:{value:0},flash:{value:0},wind:{value:_1.noise}},u={PLANET:e},d=new y(new x(1,32,16),new R({uniforms:c,defines:u,depthWrite:!1,side:1,fragmentShader:t0,vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
      }`}));d.frustumCulled=!1,d.renderOrder=1,i.add(d);let f=(t,n)=>24+8*Math.sin(.011*t+.017*n+e)+5*Math.cos(.027*n+.004*t*r)+3*Math.sin(.041*t-.016*n),p=new k(7e3,7e3,300,300);p.rotateX(-Math.PI/2);let m=p.getAttribute(`position`);for(let e=0;e<m.count;e++)m.setY(e,f(m.getX(e),m.getZ(e)));i.add(new y(p,new R({uniforms:c,defines:u,fragmentShader:n0,vertexShader:`
      varying vec3 p;
      void main(){
        p=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`})));let h=new B,g=[];function _(e,t,n,o,s=0){let u=new l(n,o,n*.83),d=new l(e*r,s+o*.5,t),f=new y(h,new R({transparent:!0,depthTest:!1,depthWrite:!1,side:1,uniforms:{...c,center:{value:d},volumeSize:{value:u},vapor:{value:_1.volumes[Math.floor(a()*3)]}},vertexShader:`
        varying vec3 point;
        void main(){
          point=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
        }`,fragmentShader:r0}));f.position.copy(d),f.scale.copy(u),g.push(f),i.add(f)}for(let e of n.banks)_(...e);for(let e=0;e<83;e++){let e=a()*3900-1950,t=a()*3900-1950;Math.abs(e)<570&&t>-950&&t<280||_(e,t,245+a()*367,(120+a()**2*352)*n.height)}return{scene:i,terrainHeight:f,update:function(t,r,i){let a=i?0:r;c.time.value=a*n.wind;for(let e of g)e.visible=e.position.distanceToSquared(t.position)<(2200+e.scale.length()*.5)**2;if(!i&&(e===4||e===7)){let t=(a+e)%9.8;c.flash.value=.61*Math.exp(-((t-3)**2)*130)+.39*Math.exp(-((t-3.35)**2)*43)}else c.flash.value=0}}}var a0={landmark:`#ad4d0c`,sight:`#8852bc`,transit:`#1368ce`,park:`#177c52`,food:`#cc5c10`,health:`#c72e56`,shop:`#107b92`,other:`#435e77`,area:`#283e55`,road:`#42586a`},o0=new l,s0=[`600 12px Inter, sans-serif`,`650 13px Inter, sans-serif`,`680 15px Inter, sans-serif`],c0=new Map;function l0(e,t,n){let r=t+n;return c0.has(r)||(c0.size>4e3&&c0.clear(),e.font=s0[n],c0.set(r,e.measureText(t).width)),c0.get(r)}function u0(e,t,n,r,i){e.save(),e.translate(t,n),e.rotate(-r),e.fillStyle=`#0079ff28`,e.beginPath(),e.arc(0,0,i*1.52,0,Math.PI*2),e.fill(),e.lineWidth=2.4,e.strokeStyle=`white`,e.lineJoin=`round`,e.fillStyle=`#076aff`,e.shadowColor=`#0c38699c`,e.shadowBlur=6,e.beginPath(),e.moveTo(0,-i),e.lineTo(i*.77,i*.8),e.lineTo(0,i*.46),e.lineTo(-i*.77,i*.8),e.closePath(),e.stroke(),e.fill(),e.restore()}function d0(e,t,n,r){e.save(),e.translate(t,n),e.fillStyle=a0[r],e.strokeStyle=`#fff`,e.lineWidth=1.7,e.beginPath(),e.arc(0,0,8.8,0,Math.PI*2),e.fill(),e.stroke(),e.lineCap=`round`,e.lineJoin=`round`,e.lineWidth=1.3;let i={sight:`M-5 -1L0 -4L5 -1ZM-3 0V3M0 0V3M3 0V3M-4 4H4`,landmark:`M0 -5L1.6 -1.7L5 -1.6L2.4 1L3 4.7L0 3L-3 4.7L-2.4 1L-5 -1.6L-1.6 -1.7Z`,transit:`M-3 3V-4H3V3ZM-3 0H3M-2 3L-3 4M2 3L3 4`,food:`M-4 -4V0H0V-4M-2 -4V4M4 4V-4L2 0H4`,park:`M0 -5L4 2H-4ZM0 2V5`,health:`M-4 0H4M0 -4V4`,shop:`M-4 -2H4L5 4H-5ZM-2 -2Q0 -7 2 -2`,other:`M0 -4A3 3 0 1 1 -.01 -4M-2 1L0 4L2 1`}[r];i&&e.stroke(new Path2D(i)),e.restore()}function f0(e,t,n,r,i,a,o,s,c){let l=o===`mini`,u=o!==`flight`,d=r.chart.labels,f=[],p=t<=760,m=n<560,h=l?3:Math.min(u?64:22,Math.max(5,Math.floor(t*n/(u?23500:49e3)))),g=l?0:m?105:p?113:145,_=l?n-22:n-(m?70:p?147:110),v=[];l?v.push([t/2-11,n/2-11,t/2+11,n/2+11]):u?v.push([t/2-21,n/2-21,t/2+21,n/2+21],[t-107,n/2-86,t,n/2+86]):(s||v.push([t*.338,n*.565,t*.662,n*.84]),v.push([t-(p?130:259),0,t,m?168:p?172:255]));let{x:y,z:b}=i.position;function x(e){if(l&&e.kind!==`area`&&e.kind!==`landmark`&&e.kind!==`road`)return;let r=e.x-y,o=e.z-b,s,c;if(u)s=t/2+r/a,c=n/2+o/a;else{if(o0.set(e.x,e.y,e.z).project(i),o0.z>1||o0.z<-1)return;s=(1+o0.x)*t/2,c=(1-o0.y)*n/2}if(s<8||s>t-8||c<g+6||c>_-7)return;let d=Math.hypot(r,o);if(!u&&d>2100)return;let p=e.priority+(e.kind===`road`?7:0)-d*(u?.017:.024);f.push({p:e,x:s,y:c,score:p})}c&&x(c);for(let e of d)x(e);f.sort((e,t)=>t.score-e.score);let S=new Set;e.save(),e.textBaseline=`middle`,e.lineJoin=`round`;let C=p&&!l;for(let{p:n,x:r,y:i}of f){if(S.size>=h)break;let a=n.name.toLowerCase();if(S.has(a))continue;let o=n.kind===`road`,s=n.kind===`area`,c=!l&&!o&&!s,d=o||l?0:s&&!C?2:1,f=l0(e,n.name,d);if(f>(l?t*.83:p?166:225))continue;let m=c&&r+f+28>t,g=c?r+(m?-15-f:15):r-f/2,_=Math.min(g,r)-12,y=i-(u?13:19),b=Math.max(g+f,r)+12,x=i+(u?13:19);_<0||b>t||v.some(([e,t,n,r])=>_<n&&b>e&&y<r&&x>t)||(v.push([_,y,b,x]),S.add(a),e.font=s0[d],e.strokeStyle=u?`#fffffff0`:`#0a1b2bde`,e.lineWidth=u?3.7:3.3,e.fillStyle=u?a0[n.kind]:o?`#fff9d6`:`white`,e.strokeText(n.name,g,i),e.fillText(n.name,g,i),c&&d0(e,r,i,n.kind))}return e.restore(),[...S]}var{clamp:p0}=a,m0=`
  <button class="map-preview" title="Open street map (V)" aria-label="Open street map" aria-pressed="false">
    <canvas aria-hidden="true"></canvas>
    <span>Map <svg viewBox="0 0 24 24"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg></span>
  </button>
  <button class="map-flight" title="Return to 3D flight (V)"><svg><use href="#pilot"/></svg>3D flight</button>
  <div class="chart-zoom">
    <button title="Zoom in" aria-label="Zoom in on streets">+</button>
    <button title="Zoom out" aria-label="Zoom out from streets">−</button>
    <button title="Reset zoom and heading" aria-label="Reset zoom and heading"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.7"/><path d="M2 12H5M19 12H22M12 2V5M12 19V22"/></svg></button>
  </div>
  <div class="chart-distance"></div>`,h0=`<button class="chart-names" aria-label="Show place labels" aria-pressed="true" title="Toggle place labels (L)">
  <svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/></svg><span>Labels</span></button>`,g0=new Map;function _0(e,t,n,r,i){if(window.orbitaOffline||Math.abs(t.lat)>85||!/^https?:$/.test(location.protocol))return!1;let a=dl(t.lat,t.lon),o=p0(Math.round(14+Math.log2(a.width/(256*i))),1,19),s=2**(o-14),c=2**o,l=a.width/(s*i),u=a.x*s-n/(2*l),d=a.y*s-r/(2*l),f=0;for(let t=Math.floor(u);t<u+n/l;t++)for(let n=Math.max(0,Math.floor(d));n<Math.min(c,d+r/l);n++){let r=`https://tile.openstreetmap.org/`+o+`/`+(t%c+c)%c+`/`+n+`.png`,i=g0.get(r);if(i||(i=new Image,i.referrerPolicy=`strict-origin-when-cross-origin`,i.crossOrigin=`anonymous`,i.src=r,g0.set(r,i),g0.size>96&&g0.delete(g0.keys().next().value)),i.complete&&i.naturalWidth){let r=Math.round((t-u)*l),a=Math.round((n-d)*l);e.drawImage(i,r,a,Math.round((t+1-u)*l)-r,Math.round((n+1-d)*l)-a),f++}}return f>0}function ev(e,t,n){let r=Math.min(devicePixelRatio||1,2,Math.sqrt(36e5/(t*n))),i=Math.round(t*r),a=Math.round(n*r);(e.width!==i||e.height!==a)&&(e.width=i,e.height=a);let o=e.getContext(`2d`);return o.setTransform(i/t,0,0,a/n,0,0),o.clearRect(0,0,t,n),o}function tv(e,t){let n=t=>e.querySelector(t);n(`.viewport`).insertAdjacentHTML(`afterend`,`<canvas class="map-overlay" aria-label="Moving map"></canvas>`),n(`.map-tools`).insertAdjacentHTML(`beforeend`,h0),n(`.map-tools`).insertAdjacentHTML(`afterend`,m0);let r=n(`.map-overlay`),i=n(`.map-preview`),a=n(`.map-preview canvas`),o=n(`.chart-names`),s=n(`.chart-distance`),c=!1,l=!1,u=!0,d=1,f=1,p=0,m=0,h=0,g=``,_=0,v,y=new Map;function b(t=!c){c=l&&t,e.classList.toggle(`overhead`,c),i.setAttribute(`aria-pressed`,String(c)),y.clear(),p=m=h=0,g=``}function x(e){d=p0(d*e,.34,5),g=``}i.onclick=()=>b(!0),n(`.map-flight`).onclick=()=>b(!1),n(`.chart-zoom button:first-child`).onclick=()=>x(1.45),n(`.chart-zoom button:nth-child(2)`).onclick=()=>x(1/1.45),n(`.chart-zoom button:last-child`).onclick=()=>{d=1,p=m=0,t()},o.onclick=()=>{u=!u,o.setAttribute(`aria-pressed`,String(u)),g=``};let S=()=>{let[e,t]=y.values();return Math.max(1,Math.hypot(e.clientX-t.clientX,e.clientY-t.clientY))};return r.onpointerdown=e=>{e.button===0&&c&&(r.setPointerCapture(e.pointerId),y.set(e.pointerId,e))},r.onpointermove=e=>{let t=y.get(e.pointerId);if(!t)return;let n=y.size===2?S():0;y.set(e.pointerId,e),n?x(S()/n):(p+=(t.clientX-e.clientX)*f,m+=(t.clientY-e.clientY)*f)},r.onlostpointercapture=e=>y.delete(e.pointerId),r.onwheel=e=>{e.preventDefault(),x(Math.exp(-p0(e.deltaY,-240,240)*.0023))},n(`.viewport`).addEventListener(`wheel`,e=>{!l||c||e.ctrlKey||(e.preventDefault(),h=p0(h+e.deltaY*.55,-360,360))},{passive:!1}),{draw:function(t,n,i){if(!l||document.body.classList.contains(`cinematic`))return;let o=e.clientWidth,p=e.clientHeight;if(!o||!p)return;let{x:m,y:h,z:y}=n.position,b=n.rotation.y,x=performance.now(),S=[m.toFixed(1),h.toFixed(1),y.toFixed(1),b.toFixed(4),n.rotation.x.toFixed(4),n.fov.toFixed(2),o,p,i,c,d].join(`/`);if(v===t&&g===S&&x-_<500||v===t&&g&&x-_<24)return;g=S,v=t,_=x;let C=ev(r,o,p),{chart:w}=t,T=c?o:a.clientWidth,E=c?p:a.clientHeight;if(!T||!E)return;let D=c?C:ev(a,T,E),O=w.draw(),k=Math.max(T,E);f=(c?Math.min(w.span*.41,Math.max(830,k*1.46))/d:Math.min(w.span*.38,1550))/k;let A=w.span/f,j=T*.5-(m+w.span*.5)/f,M=E*.5-(y+w.span*.5)/f;D.fillStyle=O?`#d1ddca`:`#91d3f5`,D.fillRect(0,0,T,E),O&&D.drawImage(O,j,M,A,A);let N=j>0||M>0||j+A<T||M+A<E,P=!w.covers(m,y),F=O&&u&&(P||c&&N)&&_0(D,t.positionAt(m,y),T,E,f*t.scale);if(c&&!F&&w.tiles){let e=w.detail(m,y,k*f,Math.max(r.width,r.height)),t=e.range/f;D.drawImage(e.canvas,o*.5+(e.x-m)/f-t/2,p*.5+(e.z-y)/f-t/2,t,t)}if(!F&&u&&f0(D,T,E,t,n,f,c?`map`:`mini`,!1,t.anchor),u0(D,T/2,E/2,b,c?15:10),c){let e=f*t.scale,n=10**Math.floor(Math.log10(100*e)),r=([5,2,1].find(t=>t*n<=100*e)??1)*n;s.textContent=r>=1e3?r/1e3+` km`:r+` m`,s.style.width=r/e+`px`}else u&&f0(C,o,p,t,n,f,`flight`,i,t.anchor)},toggle:b,setActive:function(e){l=e,e||(b(!1),d=1,v=null,r.width=a.width=1)},controls:function(e){if(!l||e.repeat||document.body.classList.contains(`cinematic`))return!1;if(e.code===`KeyV`||c&&e.code===`Escape`)b();else if(e.code===`KeyL`)o.click();else if(c&&(e.code===`Equal`||e.code===`Minus`))x(e.code===`Equal`?1.4:1/1.4);else return!1;return!0},pan:function(e){let t=!!(p||m);return e.x+=p,e.z+=m,p=m=0,t},altitude:function(e){if(!h)return e;let t=p0(e+h,14,1400);return h=0,t},get open(){return c}}}var{clamp:nv,damp:rv,lerp:iv,smoothstep:av}=a,ov=[2,0,0],sv=[`#dfdbd5`,`#ffcc86`,`#edfaff`,`#ffcfb3`,`#ffe7cc`,`#ffedcc`,`#c0f9ff`,`#aacaff`],cv=[`#16141d`,`#351a05`,`#220d0a`,`#340f0a`,`#311f1e`,`#332219`,`#072635`,`#06183d`],lv=[[0,175,-.19,0,56],[65,175,-.115,.413,75],[94,175,-.15,.46,62]],uv=[`<path d="M4 15c3-4 6-3 9-1s5 1 7 0M3 19q2-2 5 0t5 0 6 0M13 11a4 4 0 1 0-7-1"/>`,`<path d="m2 19 9-15 5 9 2-3 5 9H2Zm5-9 3 1.5L12 10l2 1"/>`,`<path d="M2 18h20M2 14h3l2-8h4l2 12m3 0 1.5-9H21l1 4"/>`],dv=e=>`<svg viewBox="0 0 24 24" aria-hidden="true">`+e+`</svg>`,fv=dv(`<path d="m5 6 7 6 7-6M5 12l7 6 7-6"/>`),pv=dv(`<path fill="currentColor" d="M7 4 19 12 7 20Z"/>`),mv=dv(`<path stroke-width="3.5" d="M8 6v12M16 6v12"/>`),hv=e=>fv+`Enter `+e+` <kbd>G</kbd>`,gv=`
  <section class="landings">
    <h3>Earth locations</h3>
    <div>${uh.map((e,t)=>`<button data-region="`+t+`">`+dv(uv[t])+e+`</button>`).join(``)}</div>
  </section>`,_v=`
  <div class="planet-controls">
    <button class="dive">${fv}<span></span><kbd>X</kbd></button>
    <div class="crossing">
      <button class="round play-pause"></button>
      <div class="depth-track">
        <input type="range" min="0" max="10000" value="0" step="1" aria-label="Planet crossing">
        <div><button data-point="0">Entry</button><button data-point=".5">Center</button><button data-point="1">Exit</button></div>
      </div>
    </div>
  </div>`;function ey(e){let t=new Set;e.scene.traverse(e=>{if(e.isInstancedMesh&&t.add(e),e.geometry&&t.add(e.geometry),e.material)for(let n of[].concat(e.material)){t.add(n),n.map&&t.add(n.map);for(let{value:e}of Object.values(n.uniforms??{}))e?.isTexture&&t.add(e)}});for(let e of t)e.dispose()}function ty(e,t,n,r,i){let a=t=>e.querySelector(t);a(`.vignette`).insertAdjacentHTML(`beforebegin`,`<div class="veil"></div>`),a(`.telemetry`).insertAdjacentHTML(`afterend`,_v),a(`.flight-hud`).insertAdjacentHTML(`beforebegin`,`<div class="chapter" role="status"></div>`);let o=a(`.veil`),c=a(`.chapter`),u=a(`.pilot-mode span`),d=a(`.telemetry h2`),f=a(`.depth-track input`),p=a(`.play-pause`),m=new ne(61,1,.25,6500);m.rotation.order=`YXZ`;let h=tv(e,()=>{m.rotation.y=0,_.setScalar(0)}),g=new l(0,1,0),_=new l,v=new l,b=new s,x=new Map,S,C,w,T,E,D,k=0,A=()=>P?.place?.name??(S.id===2?uh[F]:S.name);function j(){E?.abort(),E=null,P?.place&&(ey(P),P=null)}let M=()=>r.planet(.28+.72*t.throttle,0,S.id);function N(t){if(j(),t!==S){for(let e of x.values())ey(e);x.clear(),P=null,I&&ey(I),I=null,S=t,C=S.id>=4,w=u_(S.id,.5).depth,e.style.setProperty(`--world-color`,S.tint),a(`.dive span`).textContent=`Dive through `+S.name,f.setAttribute(`aria-label`,`Journey through `+S.name)}}let P,F,I,L,z,B,V,H,U,W,ee,te,K,re,ie=!1;function q(n,r=``){D?.abort(),D=null,k=0,L=e.dataset.phase=n;let i=!!P?.place;h.setActive(i&&n===`surface`),a(`.map-tools`).hidden=!i||n!==`surface`&&n!==`interior`,a(`.map-sources`).hidden=!(i&&n!==`interior`&&n!==`space`&&n!==`locating`),i&&(a(`.local-info span`).textContent=P.detail),e.classList.toggle(`local-flight`,i),z=0,c.textContent=r,e.classList.toggle(`transit`,![`space`,`interior`,`surface`].includes(L)),e.classList.remove(`autopilot`),a(`.trip-bar`).hidden=a(`.abort`).hidden=!0,t.stop(),_.setScalar(0),t.bank=t.boost=t.throttle=0,o.style.opacity=0}function ae(e,t=!0){o.style.backgroundColor=(t?sv:cv)[S.id],o.style.opacity=e}function oe(){j(),q(`space`),T=!1,r.planet(0,0)}function se(e){if(F=e,!x.has(e)){if(x.size>=2){let e=x.keys().next().value;ey(x.get(e)),x.delete(e)}let t=S.id===2?function(e){let t=new O,{geometry:n,terrainHeight:r,heightMap:i,sun:a}=eg(e),o=rm(t,e,{heightMap:i,span:dh}),s=new y(n,function(e,t,n){return new R({uniforms:{light:{value:t},fogColor:{value:new G().copyLinearToSRGB(n.color)},density:{value:n.density},grain:{value:tg()}},defines:{REGION:e},vertexShader:`
      attribute float shade;
      varying float occlusion;
      varying vec3 p,n;
      void main(){
        p = position;
        n = normal;
        occlusion = shade;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,fragmentShader:`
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
      }`})}(e,a,t.fog));return t.add(s),lh(t,e,r),{scene:t,terrainHeight:r,update:o.update}}(e):C?i0(S.id,!!e):u1(S.id,!!e);x.set(e,t)}P=x.get(e)}function ce(){return Math.max(0,P.terrainHeight(m.position.x,m.position.z))}function le(){let{x:e,y:t,z:n,pitch:r,yaw:i}=P.pose;m.position.set(e,t,n),m.rotation.set(r,i,0)}function ue(){let[e,t,n,r,i]=S.id===2?lv[F]:[0,175,-.14,0,C?100:65];m.position.set(e,0,t),m.position.y=ce()+i,m.rotation.set(n,r,0)}function de(e,t=0,n=!1,r=!1){N(e),T=n,se(t),ue(),ie=!1,r||i.matches?(q(`surface`),T&&pe()):(q(`descent`,C?`Entering the clouds of `+S.name:`Descending to `+A()),te={position:m.position.clone(),pitch:m.rotation.x},ae(1))}function fe(){q(`launch`,`Leaving `+S.name),W={height:m.position.y,pitch:m.rotation.x},r.transition(5)}function pe(){(L===`approach`||L===`descent`)&&(T=!0),(L===`surface`||L===`survey`)&&(T=!1,K={position:m.position.clone(),rotation:m.rotation.clone(),region:F,atFarSide:ie},q(`plunge`,C?`Diving below the clouds`:`Breaking through the surface`),r.transition(4),i.matches&&he())}function me(e){V=e,p.innerHTML=e?pv:mv,p.setAttribute(`aria-label`,e?`Resume journey`:`Pause journey`),p.title=(e?`Resume`:`Pause`)+` (Space)`}function he(){I??=r_(S.id),q(`interior`),U=B=0,b.setScalar(0),H=!1,me(!1)}async function ge(e){if(P.place&&e){let e=P.positionAt(m.position.x,m.position.z),t={lat:-e.lat,lon:fl(e.lon+180),kind:`pin`,name:`Antipode`};q(`locating`,`Mapping the far side…`),r.planet(0,0);let n=E=new AbortController;try{let e=await cm(t,n.signal);if(n.signal.aborted)return;ey(P),P=e,le()}catch(e){return n.signal.aborted?void 0:(console.error(e),ge(!1))}}else e?(se(S.id===2?ov[K.region]:1-K.region),ue()):(P.place||se(K.region),m.position.copy(K.position),m.rotation.copy(K.rotation));ie=e||K.atFarSide,te={position:m.position.clone(),rotation:m.rotation.clone()},q(`emerge`,(e?`Far side  ·  `:`Returning to `)+A()),r.transition(S.id),i.matches&&q(`surface`)}function _e(e,n){L===`surface`?(m.rotation.y-=e,m.rotation.x=nv(m.rotation.x-n,-1.48,P.place?-.36:1.48),t.turn=nv(t.turn+e*3,-1,1)):L===`interior`&&(b.x=nv(b.x+e*3,-1,1),b.y=nv(b.y-n*3,-1,1))}let J=e=>Number(t.keys.has(e));async function et(e,t){let n=P,r=D=new AbortController,i={...n.positionAt(e,t),name:n.place.name,kind:`pin`};try{let o=await cm(i,r.signal),s=m.position,c=s.x-e,l=s.z-t;if(r.signal.aborted||n!==P||o.scale!==n.scale||Math.max(Math.abs(c),Math.abs(l))>o.limit*.7||n.tiles&&!o.tiles&&o.detail!==`Open water`){ey(o);return}let u=s.y-ce();if(n.anchor){let r=n.anchor,i=r.x-e,a=r.z-t;o.anchor={...r,x:i,z:a,y:o.terrainHeight(i,a)+r.y-n.terrainHeight(r.x,r.z)}}P=o,s.set(c,u+o.terrainHeight(c,l),l),a(`.local-info span`).textContent=o.detail,ey(n)}catch(e){r.signal.aborted||console.warn(`Map extension unavailable`,e)}finally{D===r&&(D=null,k=z+(P===n?10:1))}}function tt(e){let n=J(`ArrowRight`)-J(`ArrowLeft`),r=J(`ArrowDown`)-J(`ArrowUp`);h.open||_e(n*e*1.36,r*e);let a=J(`KeyD`)-J(`KeyA`)+t.stick.x+(h.open?n:0),o=J(`KeyE`)-J(`KeyQ`),s=J(`KeyS`)-J(`KeyW`)+t.stick.y+(h.open?r:0);v.set(a,0,s),P.place?v.applyAxisAngle(g,h.open?0:m.rotation.y):v.applyQuaternion(m.quaternion),v.y+=o,v.clampLength(0,1);let l=v.length();t.boost=rv(t.boost,(J(`ShiftLeft`)||J(`ShiftRight`))*l,5,e),t.throttle=rv(t.throttle,l,7,e),t.bank=rv(t.bank,i.matches?0:-nv(a+n+t.turn,-1,1)*.27,6,e),t.turn*=Math.exp(-e*6),_.lerp(v.multiplyScalar(49+126*t.boost),1-Math.exp(-e*6));let f=P.place?m.position.y-ce():0,p=m.position.addScaledVector(_,e),y=h.open&&h.pan(p),b=P.limit??1350;p.x=nv(p.x,-b,b),p.z=nv(p.z,-b,b);let x=ce();P.place&&(p.y=x+h.altitude(f+_.y*e));let S=x+12,w=P.place?Math.max(P.pose.y+500,x+1450):800;if(p.y=nv(p.y,S,w),p.y<=S&&(o<0||!P.place&&s<0&&m.rotation.x<-.65)){pe();return}if(p.y>=w&&(o>0||s<0&&m.rotation.x>.65)){fe();return}let T=Math.max(Math.abs(p.x),Math.abs(p.z)),E=y||p.x*_.x+p.z*_.z>0||T===b;P.place&&T>=b*.72&&E&&!D&&z>=k&&et(p.x,p.z),c.textContent=T>=b?D?`Loading nearby terrain…`:P.place?`Press M to choose another location`:`Region edge · Turn back or choose a destination`:p.y>=w?`Press G to return to orbit`:``;let O=Math.round((p.y-x)*(P.scale??1));u.textContent=(ie?`Far side`:P.place?`Earth`:C?`Clouds`:`Surface`)+`  ·  `+(O>3e3?(O/1e3).toFixed(1)+` km`:O+` m`),d.textContent!==A()&&(d.textContent=A())}function nt(e,a){let o=J(`KeyD`)-J(`KeyA`)+J(`ArrowRight`)-J(`ArrowLeft`)+t.stick.x,s=J(`KeyE`)-J(`KeyQ`)+J(`ArrowUp`)-J(`ArrowDown`)-t.stick.y,c=V||H;o&&(b.x=rv(b.x,nv(o,-1,1),6,e)),s&&(b.y=rv(b.y,nv(s,-1,1),6,e));let l=J(`ShiftLeft`)||J(`ShiftRight`),p=J(`KeyS`)?-1.6:J(`KeyW`)?2:1;if(c||(B=nv(B+e*p*(1+l*2)/28,0,1)),!c&&(B>=1||B<=0&&p<0))return ge(B>=1);let{name:m,depth:h}=u_(S.id,B),g=Math.round(h).toLocaleString(`en-US`)+` km`;u.textContent=(c?`Paused`:B<.5==p>0?`Diving`:`Rising`)+`  ·  `+g,d.textContent!==m&&(d.textContent=m),H||(f.value=Math.round(B*1e4)),f.setAttribute(`aria-valuetext`,m+`, `+g+` deep`),f.style.setProperty(`--crossed`,B*100+`%`),t.throttle=c?0:.62,t.boost=c?0:l,t.bank=i.matches?0:-b.x*.17,!c&&!i.matches&&(U+=e),I.update(B,U,n.camera.aspect,b.x,b.y,i.matches),n.drawScene(I.scene,I.camera,t,U,a,i.matches,h/w,S.id);let _=i.matches?0:1-av(z,0,.48);ae(Math.max(_,av(B,.978,1)),B>.5),r.planet(0,c?0:.23+.77*h/w,S.id)}function rt(){L===`interior`?me(!V):L===`surface`&&(_.setScalar(0),t.release())}a(`.dive`).onclick=pe,p.onclick=rt;for(let t of e.querySelectorAll(`.depth-track button`))t.onclick=()=>{let e=Number(t.dataset.point);e===0||e===1?ge(e===1):(B=e,me(!0))};return f.onpointerdown=e=>{H=!0,f.setPointerCapture(e.pointerId)},f.onlostpointercapture=()=>{H=!1},f.oninput=()=>{B=Number(f.value)/1e4},f.onchange=()=>{L===`interior`&&(B===0||B===1)&&ge(B===1)},{get active(){return L!==`space`},get phase(){return L},get body(){return S},get farSide(){return ie},position:()=>P?.positionAt?.(m.position.x,m.position.z),chart:h,cancelDive:()=>{T=!1},approach:function(e,n=0,a=!1){if(i.matches)return de(e,n,a,!0);N(e),T=a,re=n,W=t.position.clone().sub(S.center),ee=t.rotation.clone(),m.position.copy(t.position),m.lookAt(S.center),te=m.quaternion.clone(),q(`approach`,`Approaching `+S.name),r.transition(S.id)},land:de,visit:function(e,t){if(N(e),P=t,P.anchor={name:t.place.name,kind:t.place.kind===`city`?`area`:`landmark`,x:0,z:0,y:t.terrainHeight(0,0)+(t.place.height??30),priority:110},ie=!1,T=!1,le(),i.matches)return q(`surface`);q(`descent`,`Approaching `+A()),te={position:m.position.clone(),pitch:m.rotation.x},ae(1)},launch:fe,stop:oe,tick:function(e,a,o){if(L===`locating`)return;z+=e;let s=n.camera.aspect;if(L===`departure`){let s=i.matches?1:nv(z/1.95,0,1);t.position.copy(te).setLength(iv(S.radius*1.013,te.length(),1-(1-s)**2)).add(S.center),t.rotation.slerpQuaternions(ee,W,av(s,.25,1)),t.throttle=1-s,n.draw(t,e,a,o,i.matches),ae(1-av(s,0,.44)),r.planet(1-s,0,S.id),s>=1&&oe()}else if(L===`approach`){let s=nv(z/1.95,0,1);t.rotation.slerpQuaternions(ee,te,av(s,0,.57)),t.position.copy(W).setLength(iv(W.length(),S.radius*1.013,s*s)).add(S.center),t.throttle=.8,n.draw(t,e,a,o,i.matches),ae(av(s,.65,1)),r.planet(s*s,0,S.id),s>=1&&de(S,re,T)}else{if(L===`interior`)return nt(e,o);if(L===`launch`){let e=i.matches?1:nv(z/1.25,0,1);if(m.position.y=iv(W.height,Math.max(1220,W.height+450),e*e),m.rotation.x=iv(W.pitch,-1.16,av(e,0,.95)),ae(av(e,.28,1)),t.throttle=e,e>=1){q(`departure`,`Returning to orbit`),t.start(S.id,s),te=t.position.clone().sub(S.center),W=t.rotation.clone(),m.position.copy(t.position),m.lookAt(S.center),ee=m.quaternion.clone(),ae(1);return}}else if(L===`descent`){let e=nv(z/2.9,0,1),n=(1-e)**2.4;m.position.copy(te.position),m.position.y+=655*n,m.position.z+=310*(1-e)**2,m.rotation.x=iv(-.99,te.pitch,av(e,0,.87)),t.throttle=1-e,ae(1-av(e,0,.45)),e>=1&&(T?q(`survey`,A()):q(`surface`))}else if(L===`survey`){let e=nv(z/2.4,0,1);m.position.z=te.position.z-30*av(e,0,1),m.position.y=Math.max(m.position.y,ce()+20),(e>=1||!T)&&(q(`surface`),T&&pe())}else if(L===`plunge`){let e=nv(z/1.65,0,1);if(m.rotation.x=iv(K.rotation.x,-1.56,av(e,0,.73)),m.position.y=iv(K.position.y,ce()+.5,e**2.7),t.throttle=e,ae(av(e,.72,1),!1),e>=1)return he(),nt(0,o)}else if(L===`emerge`){let e=nv(z/2.1,0,1);m.rotation.x=iv(1.04,te.rotation.x,av(e,.05,1)),m.position.y=iv(ce()+1,te.position.y,1-(1-e)**2),t.throttle=1-e,ae(1-av(e,0,.37)),e>=1&&q(`surface`)}L===`surface`&&tt(e),m.aspect=s,m.fov=61+(i.matches?0:11*t.boost),m.updateProjectionMatrix(),P.update(m,a,i.matches),h.open||n.drawScene(P.scene,m,t,a,o,i.matches),P.place&&L===`surface`&&h.draw(P,m,o),M()}},steer:_e,dive:pe,brake:rt,back:()=>ge(!1)}}var ny=[`KeyW`,`KeyA`,`KeyS`,`KeyD`,`KeyE`,`KeyQ`,`ShiftLeft`,`ShiftRight`,`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`],ry=`<button class="dismiss round" aria-label="Close"><svg><use href="#close"/></svg></button>`,iy=`
  <div class="vignette"></div>
  <div class="markers"></div>
  <div class="reticle" aria-hidden="true">
    <svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="1.4" fill="white"/>
      <path d="M23 4v6M4 23h6m26 0h6M14 16a11.5 11.5 0 0 0 0 14m18 0a11.5 11.5 0 0 0 0-14"/>
    </svg>
  </div>
  <div class="flight-hud">
    <div class="telemetry">
      <div class="pilot-mode"><svg><use href="#pilot"/></svg><span>Free flight</span></div>
      <h2 aria-live="polite"></h2>
      <div class="trip-bar" hidden><i></i></div>
    </div>
    <div class="shortcuts">
      <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Move</span>
      <span><svg viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/></svg>Drag to steer</span>
      <span><kbd>Shift</kbd> Boost</span>
    </div>
    <div class="tools">
      <button class="round help-toggle" title="Flight controls (?)" aria-label="Flight controls" aria-haspopup="dialog"><svg viewBox="0 0 24 24"><path d="M8.2 8a3.8 3.8 0 1 1 6.1 3c-1.5 1-2.3 1.3-2.3 3.5M12 18.6v.25" stroke-width="2.2"/></svg></button>
      <button class="round camera-toggle" title="Switch camera (C)" aria-label="First-person view" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M4 6.5h3l1.6-2h6.8l1.6 2h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="12.5" r="4"/></svg></button>
      <button class="dest-toggle" aria-haspopup="dialog"><svg><use href="#directions"/></svg>Destinations<kbd>F</kbd></button>
    </div>
  </div>
  <div class="tour-bar" hidden>
    <span class="tour-status" aria-live="polite"></span>
    <button class="tour-speed" title="Change tour speed" aria-label="Change tour speed">1×</button>
    <button class="tour-next" title="Next planet" aria-label="Next planet"><svg viewBox="0 0 24 24"><path d="M5 5v14l10-7zM19 5v14"/></svg></button>
    <button class="tour-stop" title="Stop tour" aria-label="Stop tour"><svg><use href="#close"/></svg></button>
  </div>
  <button class="abort" hidden>Stop autopilot <kbd>Esc</kbd></button>
  <div class="touch-flight">
    <div class="thumbstick" aria-label="Movement joystick"><i></i></div>
    <button class="thrust" aria-label="Fly forward with boost">Boost</button>
  </div>
  <dialog class="destinations" aria-labelledby="destination-title">
    ${ry}
    <h2 id="destination-title">Destinations</h2>
    <div class="route-type" role="group" aria-label="Flight plan">
      <button data-route="orbit"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><ellipse cx="12" cy="12" rx="11" ry="4" transform="rotate(-35 12 12)"/></svg>Orbit</button>
      <button data-route="explore"><svg viewBox="0 0 24 24"><path d="M2 19 10 5l5 8 3-4 5 10H2ZM7 10l3 2 2-2"/></svg>Explore</button>
      <button data-route="dive"><svg viewBox="0 0 24 24"><path d="m5 6 7 6 7-6M5 12l7 6 7-6"/></svg>Dive through</button>
    </div>
    <p class="plan-info"></p>
    <button class="all-planets"><svg viewBox="0 0 24 24"><path d="M6 4l13 8-13 8Z" fill="currentColor"/></svg>Dive through all 8 planets<span aria-hidden="true"></span></button>
    <div class="routes"></div>
    <button class="atlas-entry"><svg><use href="#directions"/></svg>Earth Atlas<span>Find a place</span><svg><use href="#arrow"/></svg></button>
    ${gv}
  </dialog>
  <div class="map-tools" hidden>
    <button class="back-atlas"><svg class="flip"><use href="#arrow"/></svg> Earth Atlas</button>
    <button class="local-info" aria-label="Location and map data" aria-haspopup="dialog"><span></span> ⓘ</button>
  </div>
  <div class="map-sources" hidden>
    <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> ·
    <a href="https://openmaptiles.org" target="_blank" rel="noopener">© OpenMapTiles</a> ·
    <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>
  </div>
  <dialog class="map-data" aria-labelledby="data-title">
    ${ry}
    <h2 id="data-title">Earth Atlas</h2>
    <p class="map-location" hidden></p>
    <p>Drag the globe and click a point, or search by name or coordinates. Choose Fly here, then use W A S D to move, Q and E to change altitude, and C for a clear view. Open Map (V) to pan and zoom the streets. Press L for labels or M for the atlas.</p>
    <p>Country flights start in a capital or major city where available. City flights use mapped streets and building footprints where available. Missing heights are estimated. The landmarks are artistic models. Regional views exaggerate relief and may omit small islands and streets.</p>
    <p>Online flights request nearby map and elevation tiles as you move. Only the Search OpenStreetMap button sends your search to Photon. Maps outside local coverage may load visible tiles from OpenStreetMap. The offline edition includes selected city maps.</p>
    <p class="credits">Places © <a href="https://www.geonames.org" target="_blank" rel="noopener">GeoNames</a> and Google Public Data under CC BY 4.0. Boundaries from Natural Earth. Terrain from NOAA ETOPO, Mapzen Terrain Tiles and AWS Open Data. Map tiles from <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> and © <a href="https://openmaptiles.org" target="_blank" rel="noopener">OpenMapTiles</a>. Map and search data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> under ODbL. Earth textures © Solar System Scope, CC BY 4.0. <a class="map-attribution" target="_blank" rel="noopener">Map and elevation credits</a></p>
  </dialog>
  <dialog class="flight-help" aria-labelledby="help-title">
    ${ry}
    <h2 id="help-title">Flight controls</h2>
    <p>Fly straight into any planet, or choose a trip in Destinations. Press X to fly all the way through and emerge on the far side.</p>
    <dl>
      <div><dt>Move</dt><dd>W A S D</dd></div>
      <div><dt>Rise / descend</dt><dd>E / Q</dd></div>
      <div><dt>Steer</dt><dd>Drag or arrow keys</dd></div>
      <div><dt>Boost / brake</dt><dd>Shift / Space</dd></div>
      <div><dt>Destinations</dt><dd>F</dd></div>
      <div><dt>Switch camera</dt><dd>C</dd></div>
      <div><dt>Hide / show controls</dt><dd>H</dd></div>
      <div><dt>Enter planet / return to orbit</dt><dd>G</dd></div>
      <div><dt>Dive through planet</dt><dd>X</dd></div>
      <div><dt>Pause / resume dive</dt><dd>Space</dd></div>
      <div><dt>Speed up / reverse dive</dt><dd>W / S</dd></div>
      <div><dt>Street map / 3D flight</dt><dd>V</dd></div>
      <div><dt>Place labels</dt><dd>L</dd></div>
      <div><dt>Earth Atlas</dt><dd>M</dd></div>
      <div><dt>Earth orbit</dt><dd>R</dd></div>
    </dl>
    <p class="credits">On touchscreens, use the circle to move and drag the sky to steer. Landscapes and interiors are imagined. The four giant planets have cloud layers instead of solid surfaces. Depths are approximate.</p>
  </dialog>`;function ay(e,t){let n=t.center.clone().sub(e.position),r=n.length();return n.normalize(),!ci.some(i=>{if(i===t)return!1;let a=i.center.clone().sub(e.position),o=a.dot(n);return o>0&&o<r&&a.lengthSq()-o*o<i.radius**2})}function oy(e,t,n){let r=t=>e.querySelector(t),i=r(`canvas`),a=ns(i),o=new gi;e.insertAdjacentHTML(`beforeend`,iy);let s=r(`.destinations`),c=r(`.flight-help`),u=r(`.telemetry h2`),d=r(`.pilot-mode span`),f=r(`.trip-bar`),p=f.firstElementChild,m=r(`.abort`),h=r(`.camera-toggle`),g=r(`.thumbstick`),_=!1,v=!1,y,b=0,x=0,S,C,w=e=>document.body.classList.toggle(`cinematic`,e),T=ty(e,o,a,t,n),E=ci[2],O=ci.slice(0,8),k,A,M=`explore`,N;function P(){v&&!N?.active&&(s.close(),H(),A=null,se(),w(!1),T.stop(),S=E,o.start(2,a.camera.aspect),(N??=gm(e,a,n,e=>{T.visit(E,e),t.transition(2)},()=>{window.location.hash=`flight/earth`})).show())}function F(){window.location.hash===`#atlas`?P():window.location.hash=`atlas`}r(`.atlas-entry`).onclick=F,r(`.back-atlas`).onclick=F;let I=r(`.map-attribution`);if(window.orbitaOffline){let e=document.querySelector(`#licensing`).textContent;I.href=URL.createObjectURL(new Blob([e],{type:`text/plain;charset=utf-8`}))}else I.href=`./atlas/maps.txt`;r(`.local-info`).onclick=()=>{let e=T.position(),t=r(`.map-location`);t.hidden=!e,e&&(t.textContent=e.lat.toFixed(5)+`, `+e.lon.toFixed(5)),oe(r(`.map-data`))},r(`.map-data`).onclose=()=>{r(`.map-location`).hidden=!0};function L(e){M=e;for(let t of s.querySelectorAll(`[data-route]`))t.setAttribute(`aria-pressed`,String(t.dataset.route===e));s.dataset.mode=e,r(`.landings`).hidden=e===`orbit`,r(`.plan-info`).textContent={orbit:`Fly to a planet, the Moon, the Sun or the station.`,explore:`Choose a planet to explore its terrain or clouds.`,dive:`Fly through the center and out the other side.`}[e]}for(let e of s.querySelectorAll(`[data-route]`))e.onclick=()=>L(e.dataset.route);L(M);let R=r(`.tour-bar`),z=r(`.tour-status`),B=r(`.tour-speed`),V=r(`.tour-next`);function H(){k=null,R.hidden=!0}function U(){let e=T.active?T.body:ne();k={order:O.slice(e.id).concat(O.slice(0,e.id)),index:-1,speed:1},B.textContent=`1×`,R.hidden=!1,W()}function W(){k.index++;let e=k.order[k.index];k.wait=0,k.departing=!1,z.textContent=k.index+1+` / `+O.length+`  ·  `+e.name,V.hidden=k.index===O.length-1,K(e,!0)}function ee(e){if(T.phase===`surface`){if(!T.farSide)return H();if(k.wait+=e,k.wait<3)return;if(V.hidden)return H();k.departing=!0,T.launch()}else!T.active&&!o.trip&&(k.departing?W():H())}r(`.all-planets`).onclick=U,V.onclick=W,B.onclick=()=>{k.speed=k.speed===4?1:k.speed*2,B.textContent=k.speed+`×`},r(`.tour-stop`).onclick=()=>{H(),o.trip?(o.stop(),q()):T.phase===`approach`?G():T.cancelDive()};function G(){A=null,S=T.body,T.stop(),o.start(S.id,a.camera.aspect),q()}function te(e){s.close(),A=null,T.active&&(G(),e===S)||(o.flyTo(e),t.transition(e.id%8),q())}function ne(){let e=o.trip?.body??S;if(e.id<8)return e;let t=e=>e.center.distanceTo(o.position)-e.radius;return O.reduce((e,n)=>t(e)<t(n)?e:n)}function K(e,t=!1,n=0){s.close(),T.active&&e===T.body?t&&T.phase===`surface`&&e!==E?T.dive():T.land(e,n,t):(T.active&&G(),o.position.distanceTo(e.center)<=e.radius*Math.max(5,5.8/o.aspect)&&(e===S||ui(o.position)===e)&&!o.trip?(A=null,S=e,T.approach(e,n,t)):(o.trip?.body!==e&&te(e),A={trip:o.trip,index:n,through:t}))}for(let t of e.querySelectorAll(`[data-region]`))t.onclick=()=>{H(),K(E,M===`dive`,Number(t.dataset.region))};let re=[];for(let e of ci){let t=e.id,n=document.createElement(`button`);n.dataset.destination=e.name;let i=e.name.toLowerCase();n.innerHTML=`<span class="destination-thumb">`+(t<8?`<img alt="" src="./views/`+i+`-small.webp">`:t===9?`<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="10"/><circle cx="16" cy="16" r="4"/><path d="M16 6v6M16 20v6M6 16h6m8 0h6M2 10v12m28-12v12"/></svg>`:`<span class="sphere globe-`+i+`"></span>`)+`</span>`+e.name,t>=8?n.className=`orbit-only`:r(`.all-planets span`).append(n.querySelector(`img`).cloneNode()),n.addEventListener(`click`,()=>{H(),M===`orbit`||t>=8?te(e):K(e,M===`dive`)}),r(`.routes`).append(n);let a=document.createElement(`button`);a.className=`waypoint`,a.setAttribute(`aria-label`,`Fly to `+e.name),a.innerHTML=`<i></i>`+e.name,a.addEventListener(`click`,()=>{H(),te(e)}),r(`.markers`).append(a);let o=t<8?document.createElement(`button`):null;o&&(o.className=`waypoint enter-planet`,o.innerHTML=hv(e.name),o.onclick=()=>{H(),K(e)},r(`.markers`).append(o)),re.push({body:e,tag:a,entry:o,pos:new l})}function ie(){let{camera:e}=a,t=i.clientWidth,n=i.clientHeight,r=n*.5/Math.tan(e.fov*Math.PI/360),s=[];for(let{tag:i,entry:a,body:c,pos:l}of re){let u=c.center.distanceTo(e.position),d=c.radius*r/u;l.copy(c.center).project(e);let f=t*(1+l.x)/2,p=n*(1-l.y)/2+d+22;if(a){let r=!o.trip&&c===S&&l.z>=0&&l.z<=1&&d>Math.min(n*.115,t*.125)&&f>0&&f<t&&p-d>65&&p-d<n*.75&&ay(e,c);if(a.hidden=!r,r){let e=Math.min(t-96,Math.max(96,f)),r=Math.abs(e-t*.5)<105?n*.565:Math.min(n*.575,Math.max(n*.31,p-22-d*.58));a.style.left=e+`px`,a.style.top=r+`px`,s.push({x:e,y:r,width:196}),i.hidden=!0;continue}}let m=c.id===9?144:96,h=!!o.trip||d<Math.max(5,n*.012)||d>n*.17||l.z>1||l.z<0||f<m/2||f>t-m/2||p<90||p>n*.79||Math.abs(f-t*.5)<t*.23&&p>n*.57||s.some(e=>Math.abs(e.x-f)<(m+e.width)*.5&&Math.abs(e.y-p)<35)||!ay(e,c);i.hidden=h,h||(i.style.left=f+`px`,i.style.top=p+`px`,s.push({x:f,y:p,width:m}))}}function q(){let t=o.trip?.body,n=t?t.name:S.name;u.textContent!==n&&(u.textContent=n);let r=t?A?.trip===o.trip?A.through?`Dive route`:`Approach`:`Autopilot`:`Free flight`;d.textContent!==r&&(d.textContent=r),m.hidden=f.hidden=!t,t&&(p.style.transform=`scaleX(`+o.trip.progress+`)`),e.classList.toggle(`autopilot`,!!t)}function ae(){T.chart.open&&T.chart.toggle(!1),_=!_,h.setAttribute(`aria-pressed`,String(_)),h.title=_?`Show spacecraft (C)`:`First-person view (C)`}function oe(e){o.release(),t.flight(0),t.planet(0,0),e.showModal()}for(let e of[s,c,r(`.map-data`)])e.querySelector(`.dismiss`).onclick=()=>e.close(),e.addEventListener(`click`,t=>{let n=e.getBoundingClientRect();t.target===e&&(t.clientX<n.left||t.clientX>n.right||t.clientY<n.top||t.clientY>n.bottom)&&e.close()});m.onclick=()=>{H(),o.stop(),q()},r(`.dest-toggle`).onclick=()=>oe(s),r(`.help-toggle`).onclick=()=>oe(c),h.onclick=ae;function se(){o.release(),g.firstElementChild.style.transform=``,C=null,t.flight(0),t.planet(0,0)}window.addEventListener(`blur`,se),document.addEventListener(`visibilitychange`,se),window.addEventListener(`keydown`,e=>{if(!(!v||e.metaKey||e.ctrlKey||e.altKey||document.querySelector(`#nav.open`))){if(document.querySelector(`dialog[open]`))s.open&&e.code===`KeyF`&&!e.repeat&&s.close();else if(N?.active)N.key(e);else if(T.chart.controls(e))e.preventDefault();else if(e.code===`KeyM`&&!e.repeat)F();else if(!(e.target.type===`range`&&e.code.startsWith(`Arrow`))){if(ny.includes(e.code)){if(e.preventDefault(),e.repeat)return;o.trip&&!e.code.startsWith(`Shift`)&&o.stop(),o.keys.add(e.code)}else e.repeat||(e.code===`KeyF`&&oe(s),e.code===`KeyC`&&ae(),e.code===`KeyH`&&(T.chart.open&&T.chart.toggle(!1),w(!document.body.classList.contains(`cinematic`))),e.code===`Slash`&&oe(c),(e.code===`KeyR`||e.code===`KeyG`)&&H(),e.code===`KeyG`&&(T.active?T.phase===`surface`&&!n.matches?T.launch():G():K(ne())),e.code===`KeyX`&&(T.active?T.dive():K(ne(),!0)),e.code===`KeyR`&&te(E),e.code===`Space`&&T.active?(e.preventDefault(),T.brake()):(e.code===`Space`&&(o.trip||o.velocity.length()>.01||e.target===document.body)&&(e.preventDefault(),o.stop()),e.code===`Escape`&&(document.body.classList.contains(`cinematic`)?w(!1):k?r(`.tour-stop`).click():T.phase===`interior`||T.phase===`plunge`?T.back():T.active?G():o.trip?o.stop():window.location.hash=ne().name.toLowerCase())))}}}),window.addEventListener(`keyup`,e=>o.keys.delete(e.code));let ce=new D,le=new l,ue=new j;function de(e){if(T.active)return;let t=i.getBoundingClientRect(),n=(e.clientX-t.left)/t.width,r=(e.clientY-t.top)/t.height;if(!_&&Math.abs(n-.5)<.14&&r>.61&&r<.8)return;ce.setFromCamera({x:n*2-1,y:1-2*r},a.camera);let o=1/0,s;for(let e of ci)if(ue.set(e.center,e.radius),ce.ray.intersectSphere(ue,le)){let t=le.distanceTo(ce.ray.origin);t<o&&(o=t,s=e)}return s}let fe,pe;i.addEventListener(`pointerdown`,e=>{e.button===0&&(i.setPointerCapture(e.pointerId),fe=C=e,pe=!1)}),i.addEventListener(`pointermove`,e=>{if(!C){i.style.cursor=de(e)?`pointer`:``;return}if(e.pointerId!==C.pointerId||!pe&&Math.hypot(e.clientX-fe.clientX,e.clientY-fe.clientY)<5)return;pe=!0,i.style.cursor=`grabbing`;let t=2.1/Math.max(380,i.clientHeight);(T.active?T:o).steer((e.clientX-C.clientX)*t,(e.clientY-C.clientY)*t),C=e}),i.addEventListener(`pointerup`,e=>{if(!pe&&C?.pointerId===e.pointerId){let t=de(e);t&&H(),t&&t.id<8&&t===S?K(t):t&&te(t)}}),i.addEventListener(`lostpointercapture`,()=>{C=null,i.style.cursor=``}),g.addEventListener(`pointerdown`,e=>{o.trip&&o.stop(),g.setPointerCapture(e.pointerId),me(e)});function me(e){if(!g.hasPointerCapture(e.pointerId))return;let t=g.getBoundingClientRect(),n=e.clientX-t.left-t.width/2,r=e.clientY-t.top-t.height/2,i=Math.max(30,Math.hypot(n,r));o.stick.x=n/i,o.stick.y=r/i,g.firstElementChild.style.transform=`translate(`+n*24/i+`px,`+r*24/i+`px)`}g.addEventListener(`pointermove`,me),g.addEventListener(`lostpointercapture`,()=>{o.stick.x=o.stick.y=0,g.firstElementChild.style.transform=``});let he=r(`.thrust`);he.addEventListener(`pointerdown`,e=>{o.trip&&o.stop(),he.setPointerCapture(e.pointerId),o.keys.add(`KeyW`).add(`ShiftLeft`)}),he.addEventListener(`lostpointercapture`,()=>{o.keys.delete(`KeyW`),o.keys.delete(`ShiftLeft`)});function ge(){v&&(a.resize(),o.aspect=a.camera.aspect)}new ResizeObserver(ge).observe(i);function _e(e){if(!v)return;y=requestAnimationFrame(_e);let r=k?.speed>1?.47:T.active&&T.phase!==`surface`?.28:.12,i=Math.min(r,(e-b)/1e3*(k?.speed??1));if(b=e,document.hidden||document.querySelector(`dialog[open], #nav.open`)){t.flight(0),t.planet(0,0);return}if(N?.active){N.draw(i);return}if(k&&ee(i),n.matches||(x+=i),T.active){S=T.body,T.tick(i,x,_),t.flight(o.throttle,o.boost);return}let s=o.trip,c=o.position.clone();if(o.advance(i,n.matches),s&&!o.trip){if(s===A?.trip){S=s.body,T.approach(S,A.index,A.through),A=null;return}S=s.body,t.transition(S.id%8)}if(!s&&o.velocity.length()>.1){let e=ui(o.position),t=e.center.distanceTo(o.position);if(function(e,t,n){return Number.isInteger(e.id)&&e.id>=0&&e.id<l_.length&&t>n&&n<=e.radius*1.3}(e,c.distanceTo(e.center),t)){S=e,A=null,T.approach(e);return}S=di(o,S,e)}t.flight(o.throttle,o.boost),a.draw(o,i,x,_,n.matches),q(),ie()}function J(){v&&(v=!1,N?.hide(),r(`.map-data`).close(),H(),cancelAnimationFrame(y),A=null,T.stop(),o.stop(),se(),w(!1),s.close(),c.close())}return{enter:function(e,t){v&&J(),T.stop(),v=!0,S=ci[e],ge(),o.start(e,a.camera.aspect),t===`atlas`&&P(),t===`tour`&&U(),(t===`surface`||t===`core`)&&T.land(S,0,t===`core`,!0),r(`.starting`).hidden=!0,b=performance.now(),_e(b)},leave:J,map:P}}export{oy as setupFlight};