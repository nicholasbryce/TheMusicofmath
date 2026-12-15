import {rotationNumber} from "./expansion.js";

const tau=2*Math.PI;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const paper=["#b16c46","#448a8f","#8975aa","#b09b56","#42617d"];

function line(c,pts,close=false) {
  if(!pts.length) return;
  c.beginPath();c.moveTo(...pts[0]);
  for(let i=1;i<pts.length;i++) c.lineTo(...pts[i]);
  if(close) c.closePath();
}
function point(c,x,y,r,fill=true) {
  c.beginPath();c.arc(x,y,r,0,tau);
  if(fill) c.fill();else c.stroke();
}
function setup(canvas) {
  const {width:w,height:h}=canvas.getBoundingClientRect();
  const ratio=Math.min(2,devicePixelRatio||1);
  canvas.width=Math.round(w*ratio);
  canvas.height=Math.round(h*ratio);
  const c=canvas.getContext("2d");
  c.scale(ratio,ratio);
  c.font='11px "DM Mono", monospace';
  c.lineWidth=1;
  return {c,w,h};
}
const cache=new WeakMap();
function layer(canvas,key,paint) {
  const remembered=cache.get(canvas);
  if(remembered?.key===key&&remembered.image.width===canvas.width&&remembered.image.height===canvas.height) return remembered.image;
  const image=document.createElement("canvas");
  image.width=canvas.width;image.height=canvas.height;
  const c=image.getContext("2d");
  c.scale(canvas.width/canvas.clientWidth,canvas.height/canvas.clientHeight);
  paint(c);
  cache.set(canvas,{key,image});
  return image;
}

export function drawExpansion(canvas,work,data,index,palette) {
  const {c,w,h}=setup(canvas);
  const a=data[index], mode=work.mode, ink=palette.accent;
  const {mark}=palette;
  const inks=mark?["#cf321d","#244d43","#965060","#a37c35","#23211d"]:paper;
  const r=Math.min(w,h)*.39;
  const xy=(x,y)=>[w/2+x*r,h/2-y*r];
  c.strokeStyle=c.fillStyle=ink;
  if(mode==="primewaves") {
    const frame=data.some(p=>p.x<a.x-1)?data.filter(p=>p.x>=a.x-18&&p.x<=a.x+18):data.slice(0,300);
    const max=Math.max(2,...frame.map(p=>Math.max(p.actual,p.value)));
    const left=Math.min(...frame.map(p=>p.x)), span=Math.max(.1,Math.max(...frame.map(p=>p.x))-left);
    const map=(x,y)=>[23+(w-46)*(x-left)/span,h*.68-y/max*h*.45];
    const sorted=frame.slice().sort((p,q)=>p.x-q.x);
    const stairs=[];
    for(const p of sorted) {
      if(stairs.length) stairs.push([map(p.x,0)[0],stairs.at(-1)[1]]);
      stairs.push(map(p.x,p.actual));
    }
    line(c,stairs);c.stroke();
    c.strokeStyle=inks[0];line(c,sorted.map(p=>map(p.x,p.value)));c.stroke();
    c.fillStyle=ink;point(c,...map(a.x,a.value),4);mark?.(...map(a.x,a.value));
    c.fillText("ψ(x) staircase / truncated sum",19,20);
    const terms=a.terms;
    const last=terms.at(-1)+1;
    c.fillText("CRITICAL LINE · IMAGINARY ORDINATE",18,h-53);
    c.strokeStyle=ink;line(c,[[18,h-33],[w-18,h-33]]);c.stroke();
    for(const z of terms) {
      c.fillStyle=z===a.t?inks[0]:ink;
      point(c,18+(w-36)*z/last,h-33,z===a.t?4:1.8);
    }
    return;
  }
  if(mode==="hopf") {
    c.drawImage(layer(canvas,a.fibers,ctx=>{
      const v=a.view;
      const project=([x,y,z])=>{
        const p=x*Math.cos(v)+z*Math.sin(v), depth=z*Math.cos(v)-x*Math.sin(v);
        return xy(p*.40/(1+Math.abs(depth)*.10),y*.40/(1+Math.abs(depth)*.10));
      };
      a.fibers.forEach((fiber,i)=>{
        ctx.globalAlpha=fiber===a.active?1:.35;
        ctx.strokeStyle=inks[i%inks.length];
        ctx.lineWidth=fiber===a.active?2:1;
        line(ctx,fiber.points.map(project));ctx.stroke();
      });
    }),0,0,w,h);
    const v=a.view, depth=a.z*Math.cos(v)-a.x*Math.sin(v);
    const spot=xy((a.x*Math.cos(v)+a.z*Math.sin(v))*.40/(1+Math.abs(depth)*.10),a.y*.40/(1+Math.abs(depth)*.10));
    point(c,...spot,5);mark?.(...spot);
    const base=Math.min(42,w*.12);
    c.strokeStyle=ink;point(c,w-base-12,h-base-15,base,false);
    c.beginPath();c.ellipse(w-base-12,h-base-15,base,base*.35,0,0,tau);c.stroke();
    point(c,w-base-12+base*Math.sin(a.active.beta)*Math.cos(a.active.lambda),h-base-15-base*Math.cos(a.active.beta),4);
    return;
  }
  if(mode==="penrose" || mode==="apollonian") {
    const key=a.tiles??a.circles;
    c.drawImage(layer(canvas,key,ctx=>{
      if(a.tiles) for(const t of a.tiles) {
        ctx.fillStyle=mark?(t.kind?"#bf887b66":"#65817855"):t.kind?"#cbbba077":"#678caa55";
        ctx.strokeStyle="#41556888";
        line(ctx,t.vertices.map(p=>xy(...p)),true);ctx.fill();ctx.stroke();
      }
      if(a.circles) for(const item of a.circles) {
        ctx.strokeStyle=inks[item.depth%inks.length];
        point(ctx,...xy(item.x,item.y),r/Math.abs(item.k),false);
      }
    }),0,0,w,h);
    c.fillStyle=c.strokeStyle=mark?"#ce321a":ink;
    if(a.tile){line(c,a.tile.vertices.map(p=>xy(...p)),true);c.fill();}
    else {c.lineWidth=3;point(c,...xy(a.x,a.y),r/Math.abs(a.circle.k),false);}
    return;
  }
  if(mode==="morse") {
    const rows=Math.log2(a.bits.length)+1, cell=(w-36)/a.bits.length;
    for(let row=0;row<rows;row++) {
      const n=2**row,y=18+row*(h-36)/rows;
      for(let i=0;i<n;i++) {
        c.fillStyle=a.bits[i]?inks[2]:ink;
        c.globalAlpha=row===rows-1&&i===a.index?1:.58;
        c.fillRect(18+i*cell,y,Math.max(.5,cell-.4),Math.min(18,(h-36)/rows*.72));
      }
    }
    c.globalAlpha=1;c.strokeStyle=inks[0];
    line(c,[[18+(a.index+.5)*cell,12],[18+(a.index+.5)*cell,h-15]]);c.stroke();
    return;
  }
  if(mode==="butterfly") {
    const span=1/a.zoom, left=clamp(a.focus-span/2,0,1-span);
    canvas.fluxBounds=[left,span];
    const map=(x,y)=>[22+(w-44)*(x-left)/span,h/2-y*(h-36)/8];
    c.drawImage(layer(canvas,`butterfly/${a.field.length}/${a.focus}/${a.zoom}`,ctx=>{
      for(let j=0;j<a.field.length;j++) {
        const x=j/(a.field.length-1);
        if(x<left||x>left+span) continue;
        ctx.fillStyle=inks[j%inks.length];
        for(const energy of a.field[j]) point(ctx,...map(j/(a.field.length-1),energy),1.6);
      }
    }),0,0,w,h);
    line(c,[map(a.x,-4),map(a.x,4)]);c.stroke();
    c.fillStyle=inks[0];point(c,...map(a.x,a.energy),4.5);mark?.(...map(a.x,a.energy));
    c.fillText("MAGNETIC FLUX α",17,h-8);
    return;
  }
  if(mode==="plate") {
    const radius=r*(1+Math.abs(a.amp)*.02);
    const modeValue=(x,y,m,n)=>Math.cos(Math.PI*m*x)*Math.cos(Math.PI*n*y)-Math.cos(Math.PI*n*x)*Math.cos(Math.PI*m*y);
    c.fillStyle=mark?"#1d1c18":"#25394a";c.fillRect(w/2-radius,h/2-radius,2*radius,2*radius);
    c.fillStyle=mark?"#fff3cf":"#e8c491";
    for(let j=0;j<a.density;j++) {
      let x=j*.61803398875%1,y=j*.754877666%1;
      const drift=Math.min(8,Math.floor(index/4));
      for(let step=0;step<drift;step++) {
        const value=modeValue(x,y,a.mode,a.second);
        const dx=modeValue(x+.003,y,a.mode,a.second)-modeValue(x-.003,y,a.mode,a.second);
        const dy=modeValue(x,y+.003,a.mode,a.second)-modeValue(x,y-.003,a.mode,a.second);
        const scale=.028*value/(.02+Math.hypot(dx,dy));
        x=clamp(x-dx*scale,0,1);y=clamp(y-dy*scale,0,1);
      }
      if(a.domain&&Math.hypot(x-.5,y-.5)>.5) continue;
      const z=modeValue(x,y,a.mode,a.second)*a.amp+a.mixAmount*modeValue(x,y,a.mode+1,a.second)*Math.cos(1.37*a.phase);
      c.globalAlpha=.09+.86*Math.exp(-7*Math.abs(z));
      c.fillRect(w/2+(2*x-1)*radius,h/2+(2*y-1)*radius,1.5,1.5);
    }
    c.globalAlpha=1;
    return;
  }
  if(mode==="staircase") {
    const map=(omega,k)=>[18+omega*(w-36),h*.58-k/1.5*(h*.58-22)];
    c.drawImage(layer(canvas,"tongues",ctx=>{
      for(let j=0;j<30;j++) for(let i=0;i<88;i++) {
        const omega=i/87,k=1.5*j/29, rotation=rotationNumber(omega,k,200);
        const found=[2,3,4,5,6,7,8].find(q=>Math.abs(q*rotation-Math.round(q*rotation))<.012);
        if(found) {ctx.fillStyle=inks[found%inks.length];ctx.fillRect(...map(omega,k),Math.max(1,(w-36)/87),h*.019);}
      }
    }),0,0,w,h);
    point(c,...map(a.natural,a.coupling),5);mark?.(...map(a.natural,a.coupling));
    for(const [j,f] of [a.x,a.y].entries()) {
      const x=w*(j?.69:.31),y=h*.80,rad=h*.115;
      point(c,x,y,rad,false);
      point(c,x+rad*Math.cos(tau*f),y-rad*Math.sin(tau*f),5);
    }
    return;
  }
  if(mode==="reaction") {
    const size=64, side=r*2, left=(w-side)/2,top=(h-side)/2;
    canvas.reactionBounds=[left,top,side];
    const texture=document.createElement("canvas");
    texture.width=texture.height=size;
    const tx=texture.getContext("2d"), image=tx.createImageData(size,size);
    a.field.forEach((v,i)=>{image.data.set(mark?[26+v*.82,31+v*.75,27+v*.6,255]:[25+v*.82,48+v*.70,63+v*.30,255],i*4);});
    tx.putImageData(image,0,0);
    c.drawImage(texture,left,top,side,side);
    c.strokeStyle=mark?"#ff6242":"#f6e9ac";
    if(a.method===2){line(c,[[left,top+a.y*side/size],[left+side,top+a.y*side/size]]);c.stroke();}
    else point(c,left+(a.x+.5)*side/size,top+(a.y+.5)*side/size,5,false);
    return;
  }
  if(mode==="kuramoto") {
    c.globalAlpha=.35;point(c,w/2,h/2,r,false);point(c,w/2,h/2,r*.5,false);c.globalAlpha=1;
    a.coordinates.forEach((phase,i)=>{
      if(mark){
        const pos=xy(Math.cos(phase),Math.sin(phase));
        c.strokeStyle="#22231938";
        line(c,[xy(0,0),pos]);c.stroke();
        if(i===a.active) mark(...pos);
      }
      c.fillStyle=i===a.active?inks[0]:inks[i%inks.length];
      point(c,...xy(Math.cos(phase),Math.sin(phase)),i===a.active?6:3);
    });
    c.strokeStyle=ink;
    c.lineWidth=3;
    line(c,[xy(0,0),xy(a.sync*Math.cos(a.mean),a.sync*Math.sin(a.mean))]);c.stroke();
  }
}

export function expansionChart(canvas,work,data,index,palette) {
  const a=data[index];
  const {c,w,h}=setup(canvas);
  c.strokeStyle=palette.accent;
  const series=[];
  if(work.mode==="primewaves") {
    const components=a.components.slice(0,5);
    components.forEach((_,i)=>series.push(data.slice(0,180).map(p=>p.components[i])));
  }
  if(work.mode==="morse") {
    const mean=a.bits.reduce((sum,n)=>sum+n,0)/a.bits.length;
    if(a.diagnostic) {
      const bins=Math.min(96,a.bits.length/2+1);
      series.push(Array.from({length:bins},(_,k)=>{
        let real=0,imag=0;
        a.bits.forEach((b,i)=>{const phase=tau*k*i/a.bits.length;real+=(b-mean)*Math.cos(phase);imag+=(b-mean)*Math.sin(phase);});
        return Math.hypot(real,imag)/a.bits.length;
      }));
    } else series.push(Array.from({length:48},(_,lag)=>a.bits.reduce((sum,n,i)=>sum+(n-mean)*(a.bits[(i+lag)%a.bits.length]-mean),0)/a.bits.length));
  }
  if(work.mode==="butterfly") series.push(a.levels);
  if(work.mode==="staircase") series.push(Array.from({length:100},(_,i)=>rotationNumber(i/99,a.coupling,220)));
  if(!series.length) return false;
  const min=Math.min(...series.flat()),span=Math.max(...series.flat())-min||1;
  series.forEach((values,i)=>{
    c.strokeStyle=paper[i%paper.length];
    line(c,values.map((v,j)=>[12+j/(values.length-1)*(w-24),h-10-(v-min)/span*(h-20)]));c.stroke();
  });
  return true;
}
