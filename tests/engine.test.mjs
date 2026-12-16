import {test} from 'node:test';import assert from 'node:assert/strict';import {fresh,hop,step} from '../public/engine.mjs';
test('ready is stationary and hop starts play',()=>{const s=fresh();step(s,.1);assert.equal(s.y,280);hop(s);step(s,.01);assert.equal(s.mode,'playing');assert.ok(s.y<280);});
test('gravity eventually causes boundary failure',()=>{const s=fresh();hop(s);for(let i=0;i<250&&s.mode==='playing';i++)step(s,.016,()=>.5);assert.equal(s.mode,'over');});
test('tower collision ends play',()=>{const s=fresh();hop(s);s.y=100;s.pipes=[{x:90,center:280,scored:false}];step(s,.01);assert.equal(s.mode,'over');});
test('cleared obstacle scores only once',()=>{const s=fresh();hop(s);s.pipes=[{x:22,center:280,scored:false}];step(s,.01);step(s,.01);assert.equal(s.score,1);});
test('new game resets score and state',()=>{assert.equal(fresh().score,0);assert.equal(fresh().mode,'ready');});
