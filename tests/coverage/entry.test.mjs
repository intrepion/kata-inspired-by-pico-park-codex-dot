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
 // Turning on sound lazily initializes Web Audio and Solo swap plays a different cue.
 const frequencies=[];
 let audioContexts=0;
 globalThis.AudioContext=class {
  constructor(){audioContexts++;this.currentTime=2;this.destination={}}
  resume(){return Promise.resolve()}
  createOscillator(){
   return {frequency:{value:0},connect(){},start(){frequencies.push(this.frequency.value)},stop(){}};
  }
  createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}
 };
 click('mute');assert.equal(get('mute').attrs['aria-pressed'],'true');
 assert.deepEqual(frequencies,[520]);
 click('swap');
 assert.deepEqual(frequencies,[520,410]);
 assert.equal(audioContexts,1);
 click('mute');assert.equal(get('mute').attrs['aria-pressed'],'false');
 click('swap');assert.deepEqual(frequencies,[520,410]);

 // Escape from the picker cannot resume without a resume control; its Back button can.
 click('select');
 assert.equal(get('overlay').hidden,false);
 key('Escape');
 assert.equal(get('overlay').hidden,false);
 click('back');
 assert.equal(get('overlay').hidden,true);
 assert.equal(active.id,'canvas');

 // Touching controls while paused must not capture a pointer or replace the play mode.
 click('pause');
 touch[2].listeners.get('pointerdown')({pointerId:14,preventDefault(){}});
 assert.equal(touch[2].capture,undefined);
 assert.equal(get('overlay').hidden,false);
 click('pause');
 assert.equal(get('overlay').hidden,true);
});
