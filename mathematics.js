import {zeros} from "./zeta-zeros.js";
const tau = Math.PI * 2;
const prime = n => n > 1 && Array.from({length: Math.floor(Math.sqrt(n)) - 1}, (_, i) => i + 2).every(d => n % d);
export const defaultSamples = 120;
export const maxSamples = 1000;
export const minSamples = 2;
const series = (length,fn) => Array.from({length}, (_, i) => fn(i, tau * i / defaultSamples));
const point = (x,y,value,label,extra = {}) => ({x,y,value,label,...extra});

function lorenz(rho,length) {
  let state = [1,1,1];
  const rate = ([x,y,z]) => [10*(y-x), x*(rho-z)-y, x*y-8*z/3];
  const add = (a,b,dt) => a.map((v,i)=>v+b[i]*dt);
  function step() {
    const dt = .005;
    const a = rate(state), b = rate(add(state,a,dt/2)), c = rate(add(state,b,dt/2)), d = rate(add(state,c,dt));
    state = state.map((v,i)=>v+dt*(a[i]+2*b[i]+2*c[i]+d[i])/6);
  }
  for(let i=0;i<400;i++) step();
  return series(length,() => {
    const trace = Array.from({length:18}, () => {
      step();
      const [x,y,z]=state;
      return [x*.9+y*.24,z-y*.17];
    });
    const [x,y,z]=state;
    return point(...trace.at(-1),z,`x ${x.toFixed(2)}   y ${y.toFixed(2)}   z ${z.toFixed(2)}`,{trace,pan:Math.tanh(x/13)});
  });
}

function life(_,length) {
  const size=29;
  let cells = new Set([[1,0],[2,1],[0,2],[1,2],[2,2],[12,13],[13,13],[14,13],[20,20],[21,20],[20,21],[21,21]].map(([x,y])=>y*size+x));
  return series(length,i=>{
    const frame = [...cells].map(id=>[id%size,Math.floor(id/size)]);
    const neighbors = new Map();
    for(const [x,y] of frame) {
      for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++) {
        if(!dx&&!dy) continue;
        const id=((y+dy+size)%size)*size+(x+dx+size)%size;
        neighbors.set(id,(neighbors.get(id)??0)+1);
      }
    }
    cells=new Set([...neighbors].filter(([id,n])=>n===3||(n===2&&cells.has(id))).map(([id])=>id));
    return point(i,frame.length,frame.length,`Generation ${i}   Population ${frame.length}`,{frame});
  });
}

// A disk automorphism moves the vortex center without moving the cup.
function translateDisk(x,y,a) {
  const real=1+a*x, imaginary=a*y;
  const norm=real*real+imaginary*imaginary;
  return [(real*(x+a)+imaginary*y)/norm,(real*y-imaginary*(x+a))/norm];
}

export function stir(x,y,strength,progress) {
  const center=.26;
  const [u,v]=translateDisk(x,y,-center);
  const angle=progress*strength*(1-.67*(u*u+v*v));
  const cos=Math.cos(angle), sin=Math.sin(angle);
  return translateDisk(u*cos-v*sin,u*sin+v*cos,center);
}

const coffeeSeed=[-.31,.24];
const coffeeScore=(strength,length)=>series(length,i=>{
  const progress=i/(defaultSamples-1);
  const [x,y]=stir(...coffeeSeed,strength,progress);
  const distance=Math.hypot(x-coffeeSeed[0],y-coffeeSeed[1]);
  return point(x,y,distance,`Twist ${(progress*strength).toFixed(2)} rad · Tracer displacement ${distance.toFixed(3)} · Fixed point (0.26, 0)`,{progress,pan:x,level:distance/2});
});

export const works = [
  {name:"The Coffee Stir",subject:"Brouwer fixed-point theorem",color:"#864d34",mode:"coffee",
    description:"Follow a drop of cream as the coffee turns. The stir bends every ribbon around an off-center point that stays in place.",
    equation:"F: D → D continuous   ⇒   F(p) = p for some p ∈ D",
    metric:"Tracer distance from its starting point",parameter:["Stir strength (radians)",.5,5.5,.1,4.1],generate:coffeeScore},
  {name:"Strange Attractor",subject:"Lorenz system",color:"#356643",mode:"lorenz",description:"Follow a point through a system that never quite repeats. Its height shapes pitch while its left and right turns move the sound in stereo.",equation:"ẋ = 10(y − x)   ẏ = x(ρ − z) − y   ż = xy − 8z/3",metric:"Height z",parameter:["Rayleigh parameter ρ",15,45,.5,28],generate:lorenz},
  {name:"The Critical Line",subject:"Riemann zeta function",color:"#495999",mode:"zeros",description:"Each note marks a tabulated nontrivial zeta zero on the critical line. The spacing between successive zeros shapes the pitch.",equation:"ζ(½ + itₙ) = 0",metric:"Gap between zeros",defaultSamples:30,generate:(_,length)=>zeros.slice(0,length).map((z,i)=>point(z,0,i ? z-zeros[i-1] : 0,`t${i+1} = ${z.toFixed(6)}`))},
  {name:"Phi",subject:"Fibonacci sequence",color:"#875528",mode:"petals",description:"Seeds advance by the golden angle. Notes follow the golden-angle cycle as the spiral fills in.",equation:"φ = (1 + √5)/2   θₙ = 2πn/φ²",metric:"Fraction of a turn",generate:(_,length)=>series(length,i=>{
    const turn=(i/((1+Math.sqrt(5))/2)**2)%1;
    return point(Math.sqrt(i)*Math.cos(tau*turn),Math.sqrt(i)*Math.sin(tau*turn),turn,`Seed ${i}   Angle ${(360*turn).toFixed(1)}°`);
  })},
  {name:"Infinite Within",subject:"Mandelbrot set",color:"#873a61",mode:"fractal",description:"Draw a route across the Mandelbrot set and play it back. Switch the pitch mapping to hear three different properties of the same path.",equation:"z₀ = 0   zₙ₊₁ = zₙ² + c",metric:"Escape iterations (capped)",parameter:["Iteration limit",16,100,4,52],generate:(limit,length)=>series(length,i=>{
    const x=-2.12+2.95*i/(defaultSamples-1), y=.12, n=escape(x,y,limit);
    return point(x,y,n,`c = ${x.toFixed(3)} + 0.12i   Iterations ${n}`);
  })},
  {name:"Indivisible",subject:"Prime numbers",color:"#79522f",mode:"threads",description:"Prime numbers light up along a spiral of integers. The gap since the preceding prime determines each pitch.",equation:"θ = √p × 2π/3   r = √p",metric:"Prime gap",generate:(_,length)=>{
    let p=1;
    return series(length,()=>{
      const prev=p;
      do{p++;}while(!prime(p));
      const r=Math.sqrt(p);
      return point(r*Math.cos(r*tau/3),r*Math.sin(r*tau/3),p-prev,`Prime ${p}   Gap ${p-prev}`,{prime:p});
    });
  }},
  {name:"Superposition",subject:"Fourier series",color:"#286666",mode:"fourier",description:"Odd harmonics combine to approximate a square wave. Add harmonics to sharpen the edges and change the sound.",equation:"f(θ) = (4/π) Σ sin((2k+1)θ)/(2k+1)",metric:"Wave amplitude",parameter:["Odd harmonics",1,15,1,5],generate:(count,length)=>{
    const harmonics=Array.from({length:count},(_,k)=>2*k+1);
    return series(length,(i,t)=>{
      const y=4/Math.PI*harmonics.reduce((sum,k)=>sum+Math.sin(k*t)/k,0);
      return point(t,y,y,`θ ${t.toFixed(2)} rad   f(θ) ${y.toFixed(3)}`,{harmonics});
    });
  }},
  {name:"Emergence",subject:"Conway’s Game of Life",color:"#58702e",mode:"life",description:"Patterns grow and move on a wrapping grid. The number of living cells shapes the pitch of each generation.",equation:"B3/S23   //   Birth at 3, survival at 2 or 3",metric:"Living cells",generate:life},
  {name:"Unity",subject:"Euler’s identity",color:"#6b5195",mode:"circle",description:"Travel around the unit circle. The imaginary part shapes pitch, and at π the trajectory reaches −1 on the real axis.",equation:"eⁱᶿ = cos θ + i sin θ   ·   e⁽ⁱπ⁾ + 1 = 0",metric:"Imaginary component",generate:(_,length)=>series(length,(i,t)=>point(Math.cos(t),Math.sin(t),Math.sin(t),`θ ${(t/Math.PI).toFixed(2)}π   Re ${Math.cos(t).toFixed(2)}   Im ${Math.sin(t).toFixed(2)}`))},
  {name:"Geometric Harmony",subject:"Lissajous curves",color:"#3c6592",mode:"lissajous",description:"Two perpendicular oscillations draw a single curve. Change their frequency ratio and listen as its pattern changes.",equation:"x = sin(aθ + π/3)   y = sin(2θ)",metric:"Horizontal component",parameter:["Horizontal frequency a",1,8,1,3],generate:(a,length)=>series(length,(i,t)=>point(Math.sin(a*t+Math.PI/3),Math.sin(2*t),Math.sin(a*t+Math.PI/3),`θ ${t.toFixed(2)} rad   x ${Math.sin(a*t+Math.PI/3).toFixed(3)}`))},
  {name:"Bifurcation",subject:"Logistic map",color:"#963f35",mode:"bifurcation",description:"The logistic map settles into one value, cycles, or chaos as growth increases. Choose a growth rate to hear its orbit.",equation:"xₙ₊₁ = rxₙ(1 − xₙ)",metric:"Orbit value xₙ",parameter:["Growth rate r",2.5,4,.01,3.83],generate:(r,length)=>{
    let x=.421;
    return series(length,i=>{
      x=r*x*(1-x);
      return point(r,x,x,`r ${r.toFixed(2)}   x${i+1} ${x.toFixed(4)}`);
    });
  }}
];

export function escape(x,y,limit,smooth=false,details=false) {
  let a=0,b=0,n=0;
  while(n<limit && a*a+b*b<4) {
    [a,b]=[a*a-b*b+x,2*a*b+y];
    n++;
  }
  if(details) return {iterations:n,radius:Math.hypot(a,b)};
  if(smooth&&n<limit) return n+1-Math.log2(Math.log2(Math.hypot(a,b)));
  return n;
}

export function score(work, parameter, arrangement="ensemble", length=work.defaultSamples??defaultSamples, data=work.generate(parameter,length)) {
  const min=Math.min(...data.map(p=>p.value));
  const span=Math.max(...data.map(p=>p.value))-min;
  const scale=work.mode==="coffee"?[0,3,5,7,10,12,15,17,19,22,24]:[0,2,4,7,9,12,14,16,19,21,24];
  return data.map((p,i)=>{
    const level=p.level??(span ? (p.value-min)/span : 0);
    return {...p,level,beat:i%4,bar:Math.floor(i/4),hz:arrangement==="ensemble"?(p.hz?98:130.81)*2**(scale[Math.round(level*(scale.length-1))]/12):p.hz??130.81*2**(2*level)};
  });
}
