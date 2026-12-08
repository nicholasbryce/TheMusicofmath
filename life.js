const size=56;
const area=size*size;
const wrap=n=>(n+size)%size;
const neighbours=Array.from({length:area},(_,i)=>{
  const x=i%size,y=Math.floor(i/size);
  return [-1,0,1].flatMap(dy=>[-1,0,1].filter(dx=>dx||dy).map(dx=>wrap(y+dy)*size+wrap(x+dx)));
});

function randomStream(seed) {
  let state=seed>>>0;
  return ()=>{
    state=(state+0x6d2b79f5)>>>0;
    let n=Math.imul(state^(state>>>15),state|1);
    n^=n+Math.imul(n^(n>>>7),n|61);
    return ((n^(n>>>14))>>>0)/4294967296;
  };
}

function plant(board,x,y,random,radius,density) {
  let added=0;
  for(let dy=-radius;dy<=radius;dy++) for(let dx=-radius;dx<=radius;dx++) {
    const cell=wrap(y+dy)*size+wrap(x+dx);
    if(random()<density&&!board[cell]) {board[cell]=1;added++;}
  }
  return added;
}

function quietPatch(board,random) {
  let best, fewest=Infinity;
  for(let i=0;i<7;i++) {
    const x=Math.floor(random()*size),y=Math.floor(random()*size);
    let count=0;
    for(let dy=-4;dy<=4;dy++) for(let dx=-4;dx<=4;dx++) count+=board[wrap(y+dy)*size+wrap(x+dx)];
    if(count<fewest) {fewest=count;best=[x,y];}
  }
  return best;
}

export function life(_,length,{seed=1,sparks=true}={}) {
  const random=randomStream(seed);
  let board=new Uint8Array(area), next=new Uint8Array(area);
  for(let i=0;i<9;i++) plant(board,...quietPatch(board,random),random,3,.40);
  const frames=[];
  for(let generation=0;generation<length;generation++) {
    let added=0;
    if(sparks&&generation>0&&generation%32===0) {
      for(let i=0;i<3;i++) added+=plant(board,...quietPatch(board,random),random,3,.38);
    }
    const active=[],bornCells=[];
    let births=0,deaths=0;
    for(let i=0;i<area;i++) {
      if(board[i]) {
        active.push(i);
        if(generation&&!next[i]) {bornCells.push(i);births++;}
      } else if(generation&&next[i]) deaths++;
    }
    const population=active.length;
    const activity=births+deaths;
    frames.push({
      x:generation,y:population,value:activity,level:1-Math.exp(-activity/180),activity,population,births,deaths,added,seed,generation,size,
      frame:Uint16Array.from(active),bornCells:Uint16Array.from(bornCells),
      label:`Generation ${generation} · ${population} alive · +${births} / −${deaths}${added?` · Spark +${added}`:""}`
    });
    for(let i=0;i<area;i++) {
      let count=0;
      for(const n of neighbours[i]) count+=board[n];
      next[i]=count===3||(board[i]&&count===2)?1:0;
    }
    [board,next]=[next,board];
  }
  return frames;
}
