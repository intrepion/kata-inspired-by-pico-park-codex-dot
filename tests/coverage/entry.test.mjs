import {test} from 'node:test';
import assert from 'node:assert/strict';
test('keyboard pause, touch solo takeover, gardens and rematches through real entry callbacks',async()=>{
 let next                 , t=0, active   , draws=0;
 const nodes=new Map           (),overlays=new Map           (),dw=new Map                       (),dd=new Map                       ();
 class El{
  textContent='';dataset                      ={};attrs                      ={};listeners=new Map                      ();
  hidden=false;onclick          ;capture        ;
  id       ; constructor(id       ){this.id=id}
  set innerHTML(html       ){if(this.id==='card'){overlays.clear();for(const m of html.matchAll(/\bid="([^"]+)"/g))overlays.set(m[1],new El(m[1]));for(const m of html.matchAll(/data-level="([^"]+)"/g))overlays.set('level'+m[1],Object.assign(new El('level'+m[1]),{dataset:{level:m[1]}}));}}
  querySelector(q       ){return overlays.values().next().value}
  closest(){return this}
  focus(){active=this}
  setAttribute(k       ,v       ){this.attrs[k]=v}
  toggleAttribute(k       ,state        ){if(state)this.attrs[k]='';else delete this.attrs[k]}
  removeAttribute(k       ){delete this.attrs[k]}
  setPointerCapture(id       ){this.capture=id}
  addEventListener(k       ,f    ){this.listeners.set(k,f)}
  getContext(){return new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),fillRect(){draws++}},{get:(o,k)=>o[k]??(()=>{})})}
 }
 const get=(id       )=>{if(!nodes.has(id))nodes.set(id,new El(id));return nodes.get(id) };
 const touch=['a','d','e','w'].map(key=>Object.assign(new El(key),{dataset:{key}}));
 const lookup=(id       )=>overlays.get(id)??(['coop','solo','resume','home','back'].includes(id)?null:get(id));
 const doc={querySelector:(s       )=>get(s),getElementById:lookup,querySelectorAll:(s       )=>s==='[data-key]'?touch:[...overlays.values()].filter(e=>e.dataset.level),addEventListener:(k       ,f    )=>dd.set(k,f),hidden:false};
 Object.assign(globalThis,{document:doc,HTMLElement:El,matchMedia:()=>({matches:true}),localStorage:{getItem:()=>'{"version":1,"unlocked":2}'},
  window:{addEventListener:(k       ,f    )=>dw.set(k,f)},requestAnimationFrame:(f    )=>{next=f}});
 await import('../../src/main.ts');
 const click=(id       )=>{const e=lookup(id);assert.ok(e?.onclick,id);e.onclick()};
 const key=(key       ,extra    ={})=>dw.get('keydown') ({key,preventDefault(){},...extra});
 const frame=()=>{t+=34;next(t)};
 assert.equal(active.id,'coop');assert.equal(get('overlay').hidden,false);
 click('coop');assert.match(get('mode-label').textContent,/Local co-op/);frame();assert.ok(draws>0);
 touch[1].listeners.get('pointerdown') ({pointerId:5,preventDefault(){}});assert.equal(touch[1].capture,5);assert.match(get('mode-label').textContent,/Touch solo/);
 frame();touch[1].listeners.get('pointercancel') ({});click('swap');key('Tab');
 key('Escape', {repeat:true});assert.equal(get('overlay').hidden,true);
 key('Escape');assert.equal(get('overlay').hidden,false);click('resume');assert.equal(active.id,'canvas');
 doc.hidden=true;dd.get('visibilitychange') ();assert.equal(get('overlay').hidden,false);doc.hidden=false;
 click('home');click('solo');assert.match(get('mode-label').textContent,/Tab swaps/);
 click('select');click('level1');assert.match(get('count').textContent,/Garden 2/);frame();
 key('r');assert.match(get('count').textContent,/Garden 2/);dw.get('blur') ();assert.equal(get('overlay').hidden,false);
 click('resume');click('motion');assert.equal(get('motion').attrs['aria-pressed'],'false');
 click('mute');assert.equal(get('mute').attrs['aria-pressed'],'true');
});
