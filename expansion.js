import {zeros} from "./zeta-zeros.js";

const tau=2*Math.PI;
const frames=(length,fn)=>Array.from({length},(_,i)=>fn(i));
const sample=(x,y,value,label,extra={})=>({x,y,value,label,...extra});
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const phi=(1+Math.sqrt(5))/2;

export function primeWaves(count,length,{isolate=0}={}) {
  const terms=zeros.slice(0,count);
  const powers=[];
  for(let p=2;p<=72;p++) {
    let prime=true;
    for(let d=2;d*d<=p;d++) if(p%d===0) {prime=false;break;}
    if(prime) for(let n=p;n<=72;n*=p) powers.push([n,Math.log(p)]);
  }
  return frames(length,i=>{
    const x=2.04+i*.065%69.9, log=Math.log(x);
    const components=terms.map(t=>-2*Math.sqrt(x)*(.5*Math.cos(t*log)+t*Math.sin(t*log))/(.25+t*t));
    const actual=powers.reduce((sum,[n,weight])=>sum+(n<x?weight:0),0);
    const baseline=x-Math.log(2*Math.PI)-.5*Math.log1p(-1/(x*x));
    const value=baseline+components.reduce((sum,v)=>sum+v,0);
    const t=terms[isolate ? Math.min(count,isolate)-1 : i%count];
    return sample(x,actual,value,`x ${x.toFixed(2)} · ψ ${actual.toFixed(2)} · truncated ψ ${value.toFixed(2)} · t ${t.toFixed(3)}`,{components,actual,terms,t,fidelityHz:8*t});
  });
}

export function hopfPoint(beta,lambda,angle) {
  const a=Math.cos(beta/2), b=Math.sin(beta/2);
  const divisor=1-b*Math.sin(angle+lambda);
  return [a*Math.cos(angle)/divisor,a*Math.sin(angle)/divisor,b*Math.cos(angle+lambda)/divisor];
}
function hopf(count,length,{selection=1,view=.4}={}) {
  const fibers=frames(count,j=>{
    const beta=.22+2.55*(j+.5)/count, lambda=j*tau/phi;
    return {beta,lambda,points:frames(97,k=>hopfPoint(beta,lambda,k*tau/96))};
  });
  const active=fibers[(selection-1)%count];
  return frames(length,i=>{
    const phase=i*tau/120;
    const [x,y,z]=hopfPoint(active.beta,active.lambda,phase);
    return sample(x,y,z,`Fibre ${(selection-1)%count+1} · phase ${(phase%tau).toFixed(2)} · z ${z.toFixed(3)}`,{z,phase,fibers,active,view});
  });
}

export function penroseTiles(depth,rotation=0) {
  let tiles=frames(10,i=>{
    const angle=(2*i-1)*Math.PI/10+rotation;
    const a=[Math.cos(angle),Math.sin(angle)], b=[Math.cos(angle+Math.PI/5),Math.sin(angle+Math.PI/5)];
    return i%2?[0,[0,0],a,b]:[0,[0,0],b,a];
  });
  for(let n=0;n<depth;n++) tiles=tiles.flatMap(([kind,a,b,c])=>{
    if(kind===0) {
      const p=mix(a,b,1/phi);
      return [[0,c,p,b],[1,p,c,a]];
    }
    const q=mix(b,a,1/phi), r=mix(b,c,1/phi);
    return [[1,r,c,a],[1,q,r,b],[0,r,q,a]];
  });
  return tiles;
}
function penrose(depth,length,{view=0,order=0}={}) {
  const tiles=penroseTiles(depth,view).map(([kind,a,b,c])=>{
    const x=(a[0]+b[0]+c[0])/3,y=(a[1]+b[1]+c[1])/3;
    return {kind,x,y,vertices:[a,b,c],edge:Math.hypot(b[0]-c[0],b[1]-c[1]),angle:Math.atan2(b[1]-c[1],b[0]-c[0])};
  });
  const sorted=tiles.slice();
  if(order===1) sorted.sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y));
  if(order===2) sorted.reverse();
  const thin=tiles.filter(t=>t.kind===0).length;
  return frames(length,i=>{
    const tile=sorted[i%sorted.length];
    return sample(tile.x,tile.y,tile.angle,`Tile ${i%tiles.length+1} · ${tile.kind?"obtuse":"acute"} · edge ${tile.edge.toFixed(3)} · patch ${thin} acute / ${tiles.length-thin} obtuse`,{tiles,tile,orientation:tile.angle,edge:tile.edge,kind:tile.kind});
  });
}

export function packing(depth,rotation=0) {
  const seeds=[{k:-1,x:0,y:0},{k:2,x:-.5,y:0},{k:2,x:.5,y:0},{k:3,x:0,y:2/3}].map(c=>({
    k:c.k,x:c.x*Math.cos(rotation)-c.y*Math.sin(rotation),y:c.x*Math.sin(rotation)+c.y*Math.cos(rotation),depth:0
  }));
  const circles=[...seeds];
  let branches=[[seeds,-1]];
  for(let d=1;d<=depth;d++) {
    branches=branches.flatMap(([set,previous])=>set.flatMap((old,i)=>{
      if(i===previous) return [];
      const others=set.filter((_,j)=>j!==i);
      const k=2*others.reduce((a,c)=>a+c.k,0)-old.k;
      const coordinate=key=>(2*others.reduce((a,c)=>a+c.k*c[key],0)-old.k*old[key])/k;
      const circle={k,x:coordinate("x"),y:coordinate("y"),depth:d};
      circles.push(circle);
      const next=set.slice();
      next[i]=circle;
      return [[next,i]];
    }));
  }
  return circles;
}
function apollonian(depth,length,{view=0,order=0}={}) {
  const circles=packing(depth,view);
  const list=circles.slice(1);
  if(order===1) list.sort((a,b)=>a.k-b.k);
  if(order===2) list.reverse();
  return frames(length,i=>{
    const circle=list[i%list.length];
    return sample(circle.x,circle.y,Math.log2(circle.k),`Curvature ${circle.k} · radius ${(1/circle.k).toFixed(4)} · depth ${circle.depth}`,{circle,circles,curvature:circle.k,radius:1/circle.k,depth:circle.depth});
  });
}

export function morseBit(n) {
  let bit=0;
  while(n) {bit^=n&1;n>>>=1;}
  return bit;
}
function morse(order,length,{reading=0,comparison=0,diagnostic=0}={}) {
  const size=2**order;
  const bits=frames(size,i=>comparison===1?i%2:comparison===2?(Math.imul(i+19,0x9e3779b1)>>>23)&1:morseBit(i));
  return frames(length,i=>{
    let index=i%size;
    if(reading===1) index=size-1-index;
    if(reading===2) index^=index>>1;
    const bit=bits[index];
    return sample(index,bit,bit,`Term ${index} · bit ${bit} · block size ${size}`,{bit,bits,index,diagnostic});
  });
}

export function harper(p,q,phase=0) {
  const a=frames(q,i=>frames(q,j=>i===j?2*Math.cos(tau*p*i/q+phase):0));
  for(let i=0;i<q;i++) {
    const j=(i+1)%q;
    a[i][j]+=1;
    a[j][i]+=1;
  }
  for(let sweep=0;sweep<24;sweep++) {
    let max=0;
    for(let i=0;i<q;i++) for(let j=i+1;j<q;j++) {
      const z=a[i][j];
      max=Math.max(max,Math.abs(z));
      if(Math.abs(z)<1e-10) continue;
      const angle=.5*Math.atan2(2*z,a[j][j]-a[i][i]);
      const c=Math.cos(angle),s=Math.sin(angle);
      const x=a[i][i],y=a[j][j];
      a[i][i]=c*c*x-2*c*s*z+s*s*y;
      a[j][j]=s*s*x+2*c*s*z+c*c*y;
      a[j][i]=a[i][j]=0;
      for(let k=0;k<q;k++) if(k!==i&&k!==j) {
        const u=a[k][i],v=a[k][j];
        a[k][i]=a[i][k]=c*u-s*v;
        a[k][j]=a[j][k]=s*u+c*v;
      }
    }
    if(max<1e-9) break;
  }
  return a.map((row,i)=>row[i]).sort((a,b)=>a-b);
}
const spectra=new Map();
function spectrum(q) {
  if(!spectra.has(q)) spectra.set(q,frames(q+1,p=>frames(4,k=>harper(p,q,k*tau/4)).flat().sort((a,b)=>a-b)));
  return spectra.get(q);
}
function butterfly(flux,length,{resolution=16,scan=1,band=0,zoom=1}={}) {
  const field=spectrum(resolution);
  return frames(length,i=>{
    const p=scan?(Math.round(flux*resolution)+Math.floor(i/8))%(resolution+1):Math.round(flux*resolution);
    const levels=field[p];
    const energy=levels[band ? Math.min(band-1,levels.length-1) : i%levels.length];
    return sample(p/resolution,energy,energy,`Flux ${p}/${resolution} · E ${energy.toFixed(4)}`,{field,levels,energy,flux:p/resolution,zoom,focus:flux,level:(energy+4)/8});
  });
}

function plate(mode,length,{second=3,mixAmount=0,frequency=220,damping=.5,density=1400,domain=0}={}) {
  return frames(length,i=>{
    const phase=i*tau/96;
    const amp=Math.cos(phase)*Math.exp(-damping*i/500);
    const value=amp+mixAmount*Math.cos(1.37*phase);
    return sample(i,value,value,`Modes (${mode}, ${second}) · amplitude ${value.toFixed(3)} · base ${frequency} Hz`,{
      phase,amp,mode,second,mixAmount,density,domain,fidelityHz:frequency*(mode*mode+second*second)/8
    });
  });
}

const circleStep=(x,omega,k)=>x+omega-k/tau*Math.sin(tau*x);
export function rotationNumber(omega,k,count=450) {
  let x=0;
  for(let i=0;i<120;i++) x=circleStep(x,omega,k);
  const start=x;
  for(let i=0;i<count;i++) x=circleStep(x,omega,k);
  return (x-start)/count;
}
function staircase(coupling,length,{natural=.275}={}) {
  const rotation=rotationNumber(natural,coupling);
  let x=0;
  return frames(length,i=>{
    const y=x;
    x=circleStep(x,natural,coupling);
    return sample(i*natural%1,(x%1+1)%1,rotation,`Ω ${natural.toFixed(3)} · K ${coupling.toFixed(2)} · rotation ${rotation.toFixed(4)}`,{phase:x,yPhase:y,rotation,natural,coupling,cross:Math.floor(x)>Math.floor(y),referenceCross:Math.floor(i*natural)>Math.floor((i-1)*natural)});
  });
}

export function reaction(feed,length,{kill=.061,diffusion=.16,diffusionB=.08,preset=0,simulationSpeed=8,probeX=31,probeY=32,method=0,signal=0,seed=7,disturbance}={}) {
  const size=64, cells=size*size;
  let a=new Float32Array(cells).fill(1), b=new Float32Array(cells);
  let u=new Float32Array(cells),v=new Float32Array(cells);
  function spot(cx,cy) {
    for(let y=-3;y<=3;y++) for(let x=-3;x<=3;x++) {
      const q=((cy+y+size)%size)*size+(cx+x+size)%size;
      a[q]=.46;b[q]=.26+.06*Math.sin(q*11+seed);
    }
  }
  spot(31,32);
  if(preset===1) for(let i=9;i<61;i+=13) spot(i,16);
  if(preset===2) {spot(19,23);spot(48,47);}
  if(disturbance) spot(...disturbance);
  const west=frames(cells,i=>i%size===0?i+size-1:i-1);
  const east=frames(cells,i=>i%size===size-1?i-size+1:i+1);
  const north=frames(cells,i=>(i+cells-size)%cells);
  const south=frames(cells,i=>(i+size)%cells);
  return frames(length,i=>{
    for(let k=0;k<simulationSpeed;k++) {
      for(let j=0;j<cells;j++) {
        const x=a[j],y=b[j], change=x*y*y;
        u[j]=x+diffusion*(a[west[j]]+a[east[j]]+a[north[j]]+a[south[j]]-4*x)-change+feed*(1-x);
        v[j]=y+diffusionB*(b[west[j]]+b[east[j]]+b[north[j]]+b[south[j]]-4*y)+change-(kill+feed)*y;
      }
      [a,u]=[u,a];[b,v]=[v,b];
    }
    const x=method===1?(probeX+i)%size:probeX;
    const j=probeY*size+x;
    const y=b[j];
    let value=signal===1?a[j]*y*y:signal===2?Math.abs(b[east[j]]-b[west[j]])/2:y;
    if(method===2) {
      let sum=0;
      for(let k=0;k<size;k++) {
        const m=probeY*size+k;
        sum+=signal===1?a[m]*b[m]*b[m]:signal===2?Math.abs(b[east[m]]-b[west[m]])/2:b[m];
      }
      value=sum/size;
    }
    return sample(x,probeY,value,`Step ${(i+1)*simulationSpeed} · B ${y.toFixed(3)} · signal ${value.toFixed(4)}`,{
      concentration:y,reaction:a[j]*y*y,gradient:Math.abs(b[east[j]]-b[west[j]])/2,method,field:Uint8Array.from(b,z=>Math.min(255,Math.max(0,z*510)))
    });
  });
}

function kuramoto(coupling,length,{population=36,spread=.48,distribution=0,selection=1,ramp=0}={}) {
  const phases=frames(population,i=>(i*phi%1)*tau);
  const rates=frames(population,i=>1+spread*(distribution===1?Math.sin(i*2.39996):2*i/(population-1)-1));
  return frames(length,i=>{
    const real=phases.reduce((sum,p)=>sum+Math.cos(p),0)/population;
    const imag=phases.reduce((sum,p)=>sum+Math.sin(p),0)/population;
    const sync=Math.hypot(real,imag), mean=Math.atan2(imag,real);
    const k=Math.max(0,coupling+ramp*i/120);
    const active=(selection-1)%population;
    const phase=phases[active];
    const coordinates=phases.slice();
    const crossings=[];
    for(let j=0;j<population;j++) {
      const old=phases[j];
      phases[j]+=.09*(rates[j]+k*sync*Math.sin(mean-old));
      if(Math.floor(old/tau)!==Math.floor(phases[j]/tau)) crossings.push(rates[j]);
    }
    return sample(Math.cos(phase),Math.sin(phase),sync,`Coherence ${sync.toFixed(3)} · K ${k.toFixed(2)} · oscillator ${active+1}`,{
      phase,sync,mean,coordinates,active,crossings,rates,frequency:rates[active]
    });
  });
}

// Numeric controls are [key, label, minimum, maximum, step, default].
const exhibit=(mode,name,subject,parameter,extra,generate,equation,metric,guide,reference)=>({
  mode,name,subject,parameter,extra,generate,equation,metric,description:guide,guide,reference,
  collection:["primewaves","hopf","penrose","apollonian","morse"].includes(mode)?"pure":"physics",
  color:["primewaves","hopf","penrose","apollonian","morse"].includes(mode)?"#405782":"#376353"
});
export const expansion=[
  exhibit("primewaves","The Hidden Symphony of Primes","Zeta zeros and prime powers",["Zeros",1,80,1,12],[["isolate","Isolate zero (0 follows score)",0,80,1,0]],primeWaves,
    "ψ(x) = x − Σρ x^ρ/ρ − log(2π) − ½ log(1 − x⁻²)","Truncated prime-power reconstruction",
    "Compare the prime-power staircase with a reconstruction from finitely many known critical-line zeros. This uses the explicit formula away from jumps. The formula is established and uses all nontrivial zeros; the Riemann hypothesis concerns whether all lie on the critical line.","https://mathworld.wolfram.com/ExplicitFormula.html"),
  exhibit("hopf","The Shape of Four Dimensions","Hopf fibration",["Fibre density",3,32,1,13],[["selection","Selected fibre",1,32,1,1],["view","Viewing angle",0,6.28,.05,.4]],hopf,
    "(z₁,z₂) = (cos(β/2)eⁱᵗ, sin(β/2)eⁱ⁽ᵗ⁺λ⁾)","Projected height z",
    "Each circle on the canvas is the stereographic image of a fibre over a point on S². Rotate the projection and change the selected fibre. Pitch follows projected height, and X/Y can be routed in the laboratory.","https://mathworld.wolfram.com/HopfMap.html"),
  exhibit("penrose","Order Without Repetition","Penrose tiling",["Subdivision depth",1,6,1,4],[["view","Patch rotation",0,6.28,.05,0],["order","Traversal (0 substitution, 1 radial, 2 reverse)",0,2,1,0]],penrose,
    "φ = (1 + √5)/2 · Robinson triangle subdivision","Tile orientation (radians)",
    "A finite patch of Robinson triangles subdivides by the golden ratio. Two fills distinguish acute and obtuse triangles. Change the traversal to hear a different ordering of tile angles.","https://mathworld.wolfram.com/PenroseTiles.html"),
  exhibit("apollonian","Infinite Balance","Apollonian circle packing",["Recursion depth",1,5,1,4],[["view","Seed rotation",0,6.28,.05,0],["order","Traversal (0 breadth, 1 curvature, 2 reverse)",0,2,1,0]],apollonian,
    "(Σkᵢ)² = 2Σkᵢ² · k = ±1/r","Log₂ curvature",
    "Descartes reflections generate circles tangent to their neighbours, beginning with bends −1, 2, 2 and 3. The highlighted circle supplies radius, curvature and recursion depth.","https://mathworld.wolfram.com/ApollonianGasket.html"),
  exhibit("morse","The Sequence That Refuses to Repeat","Thue–Morse sequence",["Block power of two",3,9,1,7],[["reading","Reading (0 forward, 1 reverse, 2 Gray order)",0,2,1,0],["comparison","Sequence (0 Thue–Morse, 1 alternating, 2 seeded)",0,2,1,0],["diagnostic","Diagnostic (0 autocovariance, 1 spectrum)",0,1,1,0]],morse,
    "t₂ₙ = tₙ · t₂ₙ₊₁ = 1 − tₙ","Binary states",
    "Starting with zero, append the complement of each block. The expanding rows show this substitution. Compare its sound with alternating or deterministic pseudorandom bits.","https://mathworld.wolfram.com/Thue-MorseSequence.html"),
  exhibit("butterfly","The Quantum Butterfly","Harper spectrum",["Starting magnetic flux",0,1,.01,.22],[["resolution","Matrix size",5,24,1,16],["scan","Scan flux (0 fixed, 1 scan)",0,1,1,1],["band","Isolate energy rank (0 scans)",0,96,1,0],["zoom","Flux zoom",1,8,.5,1]],butterfly,
    "Eψₙ = ψₙ₊₁ + ψₙ₋₁ + 2cos(2παn + θ)ψₙ","Selected energy eigenvalues",
    "The spectral points are eigenvalues of finite periodic Harper matrices at rational flux, sampled at four boundary-periodic phase offsets. The highlighted slice gives the frequencies of the selected energy levels after an artistic pitch mapping.","https://en.wikipedia.org/wiki/Hofstadter%27s_butterfly"),
  exhibit("plate","The Geometry of Resonance","Idealized Chladni figures",["Mode m",1,9,1,2],[["second","Mode n",1,9,1,3],["mixAmount","Mode superposition",0,1,.05,0],["frequency","Base frequency (Hz)",55,440,5,220],["damping","Damping",0,3,.1,.5],["density","Particle samples",400,4000,200,1400],["domain","Domain (0 square, 1 circular mask)",0,1,1,0]],plate,
    "u(x,y) ∝ cos(mπx)cos(nπy) − cos(nπx)cos(mπy)","Modal amplitude",
    "The particles reveal near-zero regions in a cosine standing-wave model. The circular option masks the square field, and the illustrative frequency scales with m²+n². This is an idealized visualization rather than a calibrated plate simulation.","https://en.wikipedia.org/wiki/Chladni_plate"),
  exhibit("staircase","The Devil’s Staircase","Circle maps and frequency locking",["Coupling K",0,1.5,.01,.85],[["natural","Natural rotation Ω",.02,.98,.005,.275]],staircase,
    "xₙ₊₁ = xₙ + Ω − (K/2π)sin(2πxₙ)","Estimated rotation number",
    "The highlighted point selects the natural rotation and coupling. The two rings compare the reference motion and the circle map. Flat regions in the scan indicate frequency locking, estimated after a transient.","https://en.wikipedia.org/wiki/Arnold_tongue"),
  exhibit("reaction","Reaction–Diffusion Emergence","Gray–Scott model",["Feed rate",.012,.075,.001,.035],[["kill","Kill rate",.04,.075,.001,.061],["diffusion","Diffusion A",.05,.22,.01,.16],["diffusionB","Diffusion B",.03,.17,.01,.08],["simulationSpeed","Steps per sample",1,14,1,8],["preset","Seed pattern",0,2,1,0],["probeX","Probe X",0,63,1,31],["probeY","Probe Y",0,63,1,32],["method","Probe (0 point, 1 moving, 2 row average)",0,2,1,0],["signal","Sample (0 B, 1 reaction, 2 gradient)",0,2,1,0],["seed","Seed",1,999,1,7]],reaction,
    "A′ = Dₐ∇²A − AB² + F(1−A) · B′ = Dᵦ∇²B + AB² − (F+k)B","Selected probe signal",
    "A finite-difference simulation on a wrapping grid. Colour shows concentration B. Tap the field to plant a disturbance and move the probe. Concentration, reaction rate and gradient can drive the sound.","https://mrob.com/pub/comp/xmorphia/"),
  exhibit("kuramoto","Collective Harmony","Kuramoto oscillators",["Coupling K",0,4,.05,1.15],[["population","Oscillator population",8,100,1,36],["spread","Frequency spread",.05,.9,.05,.48],["distribution","Distribution (0 uniform, 1 sinusoidal)",0,1,1,0],["selection","Highlighted oscillator",1,100,1,1],["ramp","Coupling rise per 120 samples",0,.4,.01,0]],kuramoto,
    "θ̇ᵢ = ωᵢ + Kr sin(ψ − θᵢ) · reⁱᵠ = mean(eⁱᶿⁱ)","Synchronization order parameter r",
    "Each point is an oscillator phase. The arrow shows the mean phase and coherence. As coupling grows, oscillators can move from an incoherent cloud into a tight cluster. Pitch tracks coherence, or route the selected phase and frequency.","https://en.wikipedia.org/wiki/Kuramoto_model")
];

export const technicalNotes={
  primewaves:"The sum pairs conjugate zeros ρ = ½ ± it. The curve uses samples away from jumps. The reference staircase adds log p at each prime power pᵐ. Mathematical Fidelity plays at 8t hertz, preserving ratios among the selected ordinates.",
  hopf:"(β, λ) locates a point on the base sphere. Dividing the first three S³ coordinates by one minus the fourth performs stereographic projection. The viewport applies a separate rotation and depth scale.",
  penrose:"The patch starts from ten Robinson triangles. Each replacement uses edge divisions by φ. Traversal orders are musical choices. Orientation is measured in radians from the horizontal and normalized for pitch.",
  apollonian:"Signed curvature k is the reciprocal radius; the enclosing circle carries a negative sign. A replacement bend equals twice the sum of the three shared bends minus the old bend. The same linear rule updates the bend-weighted centre.",
  morse:"The n-th bit is the parity of the population count of n. The covariance wraps around the comparison block. The spectrum is a discrete Fourier magnitude normalized by block length.",
  butterfly:"Nearest-neighbour hopping is one. The display uses real symmetric finite matrices and Jacobi eigenvalue rotations. Four potential phases are sampled per flux. Energies are linearly normalized across [−4, 4] before pitch mapping.",
  plate:"Particle positions drift down the gradient of the squared idealized amplitude. Frequency is scaled from m²+n² as an illustrative dispersion relationship. The mask changes the drawn region only.",
  staircase:"A lifted map tracks phase without wrapping. Rotation is the mean change per step after a 120-step transient. Tongue regions indicate closeness to small-denominator rational estimates. Phase crossings trigger separate panned notes.",
  reaction:"A five-point Laplacian uses periodic boundary conditions. Explicit Euler uses one dimensionless time unit per step. Colour is a clipped concentration display. Routing exposes separate concentration, reaction and gradient readouts.",
  kuramoto:"The solver uses explicit Euler with Δt = 0.09. The complex mean gives both coherence r and mean phase ψ. Phase crossings aggregate into a bounded audio voice, and the coupling ramp is per 120 samples."
};
