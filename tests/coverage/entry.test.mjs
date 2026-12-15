import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DT} from '../../src/world.ts';

// Verified, ordinary solo routes from the campaign tests. Each tuple is
// [friend, input mask (left/right/jump/light), simulation ticks].
const routes = [
  [[0,0,20],[0,6,1],[0,2,97],[0,6,1],[0,2,89],[0,0,100],[0,2,264],[0,0,100],[1,2,70],[1,6,1],[1,2,89],[1,0,100],[1,2,226]],
  [[0,0,20],[0,6,1],[0,2,31],[0,0,43],[0,6,1],[0,2,70],[0,0,100],[0,8,1],[0,0,1],[0,2,36],[0,6,1],[0,2,78],[0,0,100],[1,2,5],[1,6,1],[1,2,70],[1,0,100],[1,2,35],[1,6,1],[1,2,78],[1,0,100],[1,8,1],[1,0,1],[0,2,196]],
  [[0,0,20],[0,6,1],[0,2,72],[0,0,100],[0,6,1],[0,2,75],[0,0,100],[0,6,1],[0,2,76],[0,0,100],[0,8,1],[0,0,1],[1,1,27],[1,6,1],[1,2,72],[1,0,100],[1,6,1],[1,2,75],[1,0,100],[1,8,1],[1,0,1],[1,6,1],[1,2,61],[1,6,1],[1,2,24],[1,0,100],[0,2,187]],
  [[0,0,20],[0,6,1],[0,2,97],[0,6,1],[0,2,78],[0,0,100],[0,8,1],[0,0,1],[0,6,1],[0,2,86],[0,0,100],[0,6,1],[0,2,97],[0,0,100],[1,2,70],[1,6,1],[1,2,78],[1,0,100],[1,6,1],[1,2,87],[1,0,100],[1,8,1],[1,0,1],[1,6,1],[1,2,97],[1,0,100],[0,2,51]],
  [[0,0,20],[1,5,1],[1,1,26],[1,0,48],[1,6,1],[1,2,72],[1,0,100],[1,8,1],[1,0,1],[0,6,1],[0,2,58],[0,6,1],[0,2,24],[0,0,100],[0,6,1],[0,2,78],[0,0,100],[0,6,1],[0,2,70],[0,0,100],[0,2,41],[0,6,1],[0,2,27],[0,0,100],[0,6,1],[0,2,75],[0,0,100],[0,8,1],[0,0,1],[0,2,96],[0,0,100],[1,6,1],[1,2,78],[1,0,100],[1,6,1],[1,2,70],[1,0,100],[1,6,1],[1,2,56],[1,0,100],[1,2,133]],
  [[0,0,20],[0,6,1],[0,2,72],[0,0,100],[0,8,1],[0,0,1],[0,6,1],[0,2,73],[0,0,100],[0,6,1],[0,2,81],[0,0,100],[0,8,1],[0,0,1],[1,1,27],[1,6,1],[1,2,72],[1,0,100],[1,6,1],[1,2,72],[1,0,100],[1,8,1],[1,0,1],[1,6,1],[1,2,58],[1,6,1],[1,2,24],[1,0,100],[1,2,98],[1,0,100],[1,8,1],[1,0,1],[1,2,125],[1,0,100],[0,2,184]]
];
test('keyboard pause, touch solo takeover, gardens and rematches through real entry callbacks',async()=>{
 let next, t=0, active, draws=0, modal='';
 const saved=[];
 const nodes=new Map           (),overlays=new Map           (),dw=new Map                       (),dd=new Map                       ();
 class El{
  textContent='';dataset                      ={};attrs                      ={};listeners=new Map                      ();
  hidden=false;onclick          ;capture        ;
  id       ; constructor(id       ){this.id=id}
  set innerHTML(html       ){if(this.id==='card'){modal=html;overlays.clear();for(const m of html.matchAll(/\bid="([^"]+)"/g))overlays.set(m[1],new El(m[1]));for(const m of html.matchAll(/data-level="([^"]+)"/g))overlays.set('level'+m[1],Object.assign(new El('level'+m[1]),{dataset:{level:m[1]}}));}}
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
 const lookup=(id       )=>overlays.get(id)??(['coop','solo','resume','home','back','next','again'].includes(id)?null:get(id));
 const doc={querySelector:(s       )=>get(s),getElementById:lookup,querySelectorAll:(s       )=>s==='[data-key]'?touch:[...overlays.values()].filter(e=>e.dataset.level),addEventListener:(k       ,f    )=>dd.set(k,f),hidden:false};
 Object.assign(globalThis,{document:doc,HTMLElement:El,matchMedia:()=>({matches:true}),localStorage:{getItem:()=>'{"version":1,"unlocked":2}',setItem:(k,v)=>saved.push([k,JSON.parse(v)])},
  window:{addEventListener:(k       ,f    )=>dw.set(k,f)},requestAnimationFrame:(f    )=>{next=f}});
 await import('../../src/main.ts');
 const click=(id       )=>{const e=lookup(id);assert.ok(e?.onclick,id);e.onclick()};
 const key=(key       ,extra    ={})=>dw.get('keydown') ({key,preventDefault(){},...extra});
 const frame=()=>{t+=34;next(t)};
 assert.equal(active.id,'coop');assert.equal(get('overlay').hidden,false);
 click('coop');assert.match(get('mode-label').textContent,/Local co-op/);
 click('swap');
 assert.match(get('mode-label').textContent,/Local co-op/);
 let ignored=true;
 key('x',{preventDefault(){ignored=false;}});
 assert.equal(ignored,true);
 frame();assert.ok(draws>0);
 touch[1].listeners.get('pointerdown') ({pointerId:5,preventDefault(){}});assert.equal(touch[1].capture,5);assert.match(get('mode-label').textContent,/Touch solo/);
 frame();touch[1].listeners.get('pointercancel') ({});
 touch[0].listeners.get('pointerdown')({pointerId:8,preventDefault(){}});
 assert.equal(touch[0].capture,8);
 touch[0].listeners.get('pointerup')({});
 click('swap');key('Tab');
 key('Escape', {repeat:true});assert.equal(get('overlay').hidden,true);
 key('Escape');assert.equal(get('overlay').hidden,false);frame();assert.equal(get('overlay').hidden,false);click('resume');assert.equal(active.id,'canvas');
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

 // UI controls keep guide navigation and held-key handling independent.
 let prevented=false;
 key('x',{target:get('mode-label'),preventDefault(){prevented=true;}});
 assert.equal(prevented,false);
 key('r',{repeat:true});
 assert.match(get('count').textContent,/Garden 2/);
 key('Tab',{repeat:true});
 dd.get('visibilitychange')();
 click('pause');
 dw.get('blur')();
 doc.hidden=true;dd.get('visibilitychange')();doc.hidden=false;
 key('d'); // A paused garden must ignore movement input.
 click('home');click('solo');click('mute');
 frequencies.length=0;

 const control=['a','d','w','e'];
 for (let index=0; index<routes.length; index++) {
  let friend=0;
  assert.match(get('count').textContent,new RegExp(`Garden ${index+1} /`));
  route: for(const [id,mask,count] of routes[index]){
   if(id!==friend){key('Tab');friend=id;}
   const held=control.filter((_,i)=>mask&(1<<i));
   for (const k of held)key(k);
   for(let i=0;i<count;i++){
    t+=DT*1000;
    next(t);
    if(!get('overlay').hidden&&lookup('next')){for(const k of held)dw.get('keyup')({key:k});break route;}
   }
   for(const k of held)dw.get('keyup')({key:k});
  }
  assert.match(modal,new RegExp(`Garden ${index+1} restored`));
  assert.match(get('status').textContent,/Key found/);
  assert.deepEqual(saved.at(-1),['little-lights-progress',{version:1,unlocked:Math.min(6,index+2)}]);
  const count=saved.length;
  click('select');click('back');
  assert.equal(saved.length,count,'viewing a completed garden does not reward it again');
  assert.match(modal,index===5?/Look what we grew/:/A little brighter, together/);
  if(index===5){
   assert.match(modal,/Every beacon is awake/);
   assert.match(modal,/Play again/);
   click('next');
   assert.match(get('count').textContent,/Garden 1/);
  } else {
   assert.match(modal,/Next garden/);
   click('next');
  }
 }
 assert.equal(saved.length,6);
 assert.equal(saved[0][1].unlocked,2);
 assert.ok(frequencies.includes(620),'lighting a beacon plays its cue');
 assert.ok(frequencies.includes(740),'collecting the shared key plays its cue');
 assert.equal(frequencies.filter(f=>f===880).length,6);
});
