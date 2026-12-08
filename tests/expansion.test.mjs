import assert from "node:assert/strict";
import {test} from "node:test";
import {expansion,harper,hopfPoint,morseBit,packing,penroseTiles,rotationNumber} from "../expansion.js";
import {score} from "../mathematics.js";
import {configureScore,studioSettings} from "../studio.js";

test("mathematical reference values",()=>{
  assert.deepEqual(Array.from({length:8},(_,i)=>morseBit(i)),[0,1,1,0,1,0,0,1]);
  assert.ok(Math.abs(rotationNumber(.27,0)-.27)<1e-9);
  assert.equal(penroseTiles(2).length,50);
  assert.deepEqual(hopfPoint(0,0,0),[1,0,0]);
  const circles=packing(3);
  assert.ok(circles.every(c=>Number.isInteger(c.k)));
  assert.ok(circles.slice(1).every(c=>Math.hypot(c.x,c.y)+1/c.k<=1+1e-8));
  const energies=harper(0,8);
  assert.ok(Math.abs(energies[0])<1e-8&&Math.abs(energies.at(-1)-4)<1e-8);
  assert.ok(Math.abs(energies.reduce((a,b)=>a+b,0)-16)<1e-8);
});

test("all exhibits support a finite 1,000-sample schedule",()=>{
  for(const work of expansion) {
    const extras=Object.fromEntries(work.extra.map(([name,,,,,value])=>[name,value]));
    const parameter=work.parameter[4];
    const raw=work.generate(parameter,1000,extras);
    const data=score(work,parameter,"ensemble",1000,raw);
    assert.equal(data.length,1000,work.name);
    assert.ok(data.every(p=>[p.x,p.y,p.value,p.hz].every(Number.isFinite)),work.name);
  }
});

test("routing combines sources, skips unavailable signals and respects inversion",()=>{
  const route={source:"x",target:"pitch",curve:"linear",min:110,max:440,strength:1,smooth:0,invert:true,enabled:true};
  const settings={...studioSettings(),routes:[route,{...route,source:"concentration"}]};
  const raw=[{x:0,y:0,value:0,level:0,hz:130},{x:1,y:0,value:1,level:1,hz:520}];
  const data=configureScore(raw,"ensemble",settings);
  assert.deepEqual(data.map(p=>p.hz),[440,110]);
  assert.ok(data.every(p=>p.routes.length===1));
});

test("fidelity retains the ratio between zeta ordinates",()=>{
  const work=expansion.find(w=>w.mode==="primewaves"),raw=work.generate(3,3);
  const data=configureScore(score(work,3,"direct",3,raw),"direct",studioSettings());
  assert.equal(data[1].hz/data[0].hz,raw[1].t/raw[0].t);
});
