import {test} from 'node:test';
import assert from 'node:assert/strict';
import {render} from '../../src/render.ts';
import {createWorld} from '../../src/world.ts';

test('render shows key and locked portal, then ready portal and active solo player without mutating world',()=>{
 const calls                              =[];
 const noop=()=>{};
 const ctx={fillRect:noop,roundRect:noop,beginPath:noop,fill:noop,stroke:noop,ellipse:noop,moveTo:noop,lineTo:noop,arc:noop,
  createLinearGradient:()=>({addColorStop:noop}),
  fillText:(text       ,x       ,y       )=>calls.push([text,x,y])
 }                                       ;
 const world=createWorld(0),d=world.level.portal;
 function scene(solo        ,active       ){
  calls.length=0;
  const before=structuredClone(world);
  render(ctx,world,{time:800,reduced:true,solo,active});
  assert.deepEqual(world,before);
 }
 const portal=(symbol       )=>calls.some(([label,x,y])=>label===symbol&&x===d.x+d.w/2&&y===d.y+47);
 scene(false,0);
 assert.ok(calls.some(([label])=>label==='KEY'));
 assert.ok(portal('⌑'));
 assert.equal(calls.some(([label])=>label==='▼'),false);
 world.key=true;
 world.lit.fill(true);
 scene(true,1);
 assert.equal(calls.some(([label])=>label==='KEY'),false);
 assert.ok(portal('✦'));
 assert.deepEqual(calls.filter(([label])=>label==='▼'),[['▼',world.players[1].x+13,world.players[1].y-39]]);
});
