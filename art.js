import {escape,stir} from "./mathematics.js";
import {fractalPlane} from "./fractal.js";

function surface(canvas) {
  const {width,height}=canvas.getBoundingClientRect();
  const ratio=window.devicePixelRatio||1;
  canvas.width=Math.round(width*ratio);
  canvas.height=Math.round(height*ratio);
  const ctx=canvas.getContext("2d");
  ctx.scale(ratio,ratio);
  return {ctx,width,height};
}

function line(ctx,points) {
  ctx.beginPath();
  points.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.stroke();
}

function dot(ctx,x,y,r) {
  ctx.beginPath();
  ctx.arc(x,y,r,0,Math.PI*2);
  ctx.fill();
}

function coffee(ctx,width,height,progress,strength,print) {
  const r=Math.min(width,height)*.418;
  ctx.translate(width*.5,height*.51);
  ctx.scale(r,r);
  const circle=radius=>{
    ctx.beginPath();
    ctx.arc(0,0,radius,0,Math.PI*2);
  };
  ctx.shadowColor="#27120e66";
  ctx.shadowBlur=print?0:26;
  circle(1.075);
  ctx.fillStyle="#d9b698";
  ctx.fill();
  ctx.shadowBlur=0;
  circle(1.035);
  ctx.fillStyle="#946248";
  ctx.fill();
  circle(1);
  ctx.clip();
  const roast=ctx.createRadialGradient(-.28,-.28,.05,0,0,1);
  roast.addColorStop(0,"#945337");
  roast.addColorStop(.7,"#552c21");
  roast.addColorStop(1,"#301915");
  ctx.fillStyle=print?"#191816":roast;
  ctx.fillRect(-1,-1,2,2);

  if(print){
    ctx.fillStyle="#de391d";
    dot(ctx,.26,0,.255);
  }
  for(let ribbon=0;ribbon<26;ribbon++) {
    const offset=(ribbon-12.5)*.026;
    const path=Array.from({length:145},(_,i)=>{
      const x=-.94+1.88*i/144;
      const y=offset+.089*Math.sin(x*3.4+ribbon*.21);
      return stir(x,y,strength,progress);
    });
    ctx.lineCap="round";
    ctx.strokeStyle=ribbon%5===0?"#f2ce9f":"#db9a6c";
    if(print) ctx.strokeStyle="#f9ecd7";
    ctx.globalAlpha=(print?.45:.13)+.31*Math.sin(Math.PI*(ribbon+1)/27);
    ctx.lineWidth=ribbon%5===0?.019:.007;
    line(ctx,path);
  }
  ctx.globalAlpha=.8;
  ctx.strokeStyle="#f7deac";
  ctx.lineWidth=.009;
  ctx.setLineDash([.018,.026]);
  const trailStart=Math.max(0,progress-1);
  const trail=Array.from({length:65},(_,i)=>stir(-.31,.24,strength,trailStart+i/64*(progress-trailStart)));
  line(ctx,trail);
  ctx.setLineDash([]);
  ctx.globalAlpha=1;
  ctx.fillStyle="#fff2cc";
  dot(ctx,...trail.at(-1),.021);
  ctx.strokeStyle="#fff2cc";
  ctx.lineWidth=.009;
  ctx.beginPath();
  ctx.arc(.26,0,.044,0,Math.PI*2);
  ctx.stroke();
  line(ctx,[[.26-.061,0],[.26+.061,0]]);
  line(ctx,[[.26,-.061],[.26,.061]]);
}

function framedLayer(canvas,cache,key,paint) {
  if(cache.key!==key) {
    const layer=document.createElement("canvas");
    layer.width=canvas.width;
    layer.height=canvas.height;
    const layerCtx=layer.getContext("2d");
    layerCtx.scale(layer.width/canvas.clientWidth,layer.height/canvas.clientHeight);
    paint(layerCtx);
    cache.key=key;
    cache.layer=layer;
  }
  return cache.layer;
}

function mandelbrot(canvas,ctx,width,height,limit,data,index,cache,preview,mark) {
  const plane=fractalPlane(width,height);
  const {pixel,left,right,top,bottom,scale}=plane;
  const [x0,y0]=pixel(left,top);
  const w=(right-left)*scale, h=(top-bottom)*scale;
  const key=["fractal",canvas.width,canvas.height,limit].join("/");
  const image=framedLayer(canvas,cache,key,layer=>{
    const resolution=330, rows=Math.ceil(resolution*h/w);
    const source=document.createElement("canvas");
    source.width=resolution;
    source.height=rows;
    const bitmap=source.getContext("2d");
    const pixels=bitmap.createImageData(resolution,rows);
    for(let j=0;j<rows;j++) for(let i=0;i<resolution;i++) {
      const x=left+(right-left)*(i+.5)/resolution;
      const y=top-(top-bottom)*(j+.5)/rows;
      const n=escape(x,y,limit,true);
      const band=.5+.5*Math.cos(3.2*Math.sqrt(Math.max(0,n)));
      const glow=Math.min(1,Math.max(0,n)/15);
      const k=(j*resolution+i)*4;
      const inside=n>=limit;
      const ink=inside?19:219-glow*(48+band*109);
      pixels.data[k]=ink+5;
      pixels.data[k+1]=ink+2;
      pixels.data[k+2]=ink;
      pixels.data[k+3]=255;
    }
    bitmap.putImageData(pixels,0,0);
    layer.drawImage(source,x0,y0,w,h);
  });
  ctx.drawImage(image,0,0,width,height);
  ctx.strokeStyle="#eadbce88";
  ctx.setLineDash([3,5]);
  line(ctx,[pixel(left,0),pixel(right,0)]);
  line(ctx,[pixel(0,bottom),pixel(0,top)]);
  ctx.setLineDash([]);
  ctx.lineJoin=ctx.lineCap="round";
  const path=preview??data.map(p=>[p.x,p.y]);
  const coords=path.map(p=>pixel(...p));
  ctx.lineWidth=4;
  ctx.strokeStyle="#1b1027";
  line(ctx,coords);
  ctx.lineWidth=1.5;
  ctx.strokeStyle="#fff4ddac";
  line(ctx,coords);
  if(!preview) {
    ctx.strokeStyle=mark?"#de391d":"#ffc172";
    mark?.(...coords[index]);
    line(ctx,coords.slice(0,index+1));
  }
  ctx.fillStyle="#fff1d2";
  dot(ctx,...(preview?coords.at(-1):coords[index]),4.5);
  ctx.font="10px \"DM Mono\", monospace";
  ctx.fillText("Re(c)",x0+w-36,pixel(0,0)[1]-6);
  ctx.fillText("Im(c)",pixel(0,0)[0]+6,y0+14);
}

export function artwork(canvas,work,data,index,parameter,colors,cache,preview) {
  const {ctx,width,height}=surface(canvas);
  const {accent,grid,paper}=colors;
  const active=data[index];
  const mode=work.mode;
  ctx.font="11px \"DM Mono\", monospace";
  ctx.lineCap="round";
  if(mode==="coffee") {
    ctx.save();
    const next=data[index+1]??active;
    const progress=active.progress+(next.progress-active.progress)*(colors.phase??0);
    coffee(ctx,width,height,progress,parameter,colors.mark);
    const [px,py]=stir(-.31,.24,parameter,progress);
    const radius=Math.min(width,height)*.418;
    colors.mark?.(width*.5+px*radius,height*.51+py*radius);
    ctx.restore();
    ctx.fillStyle=accent;
    ctx.fillText("SURFACE TRACE",colors.mark?28:13,21);
    ctx.fillText(`TWIST ${(active.progress*parameter).toFixed(2)} RAD`,colors.mark?28:13,height-13);
    return;
  }
  if(mode==="fractal") {
    mandelbrot(canvas,ctx,width,height,parameter,data,index,cache,preview,colors.mark);
    return;
  }
  if(mode==="life") {
    const {size:side}=active;
    const size=Math.min(width,height)/(side+7);
    const left=(width-size*side)/2, top=(height-size*side)/2;
    ctx.fillStyle=colors.mark?"#191916":"#1c302b";
    ctx.fillRect(left,top,size*side,size*side);
    const drawCell=id=>ctx.fillRect(left+(id%side)*size+.3,top+Math.floor(id/side)*size+.3,size-.6,size-.6);
    for(let age=Math.min(4,index);age>=1;age--) {
      ctx.fillStyle="#5daca0";
      ctx.globalAlpha=.08+(4-age)*.09;
      for(const id of data[index-age].frame) drawCell(id);
    }
    ctx.globalAlpha=1;
    ctx.fillStyle="#b4d7a0";
    for(const id of active.frame) drawCell(id);
    ctx.fillStyle=colors.mark?"#ff6945":"#ffe1a1";
    for(const id of active.bornCells) drawCell(id);
    ctx.fillStyle=accent;
    ctx.fillText(`GENERATION ${active.generation}`,left,top+size*side+15);
    if(active.added) ctx.fillText(`SPARK +${active.added}`,left,top-7);
    return;
  }

  if(cache.geometry?.data!==data) {
    const trace=data.flatMap(p=>p.trace??[[p.x,p.y]]);
    const xs=trace.map(p=>p[0]), ys=trace.map(p=>p[1]);
    cache.geometry={data,trace,bounds:[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)]};
    cache.key=undefined;
  }
  const {trace,bounds}=cache.geometry;
  let [xmin,xmax,ymin,ymax]=bounds;
  if(mode==="bifurcation") [xmin,xmax,ymin,ymax]=[2.5,4,0,1];
  if(mode==="zeros") [ymin,ymax]=[-1,1];
  if(mode==="fourier") [ymin,ymax]=[-1.45,1.45];
  if(mode==="circle") [xmin,xmax,ymin,ymax]=[-1.2,1.2,-1.2,1.2];
  const dx=xmax-xmin||1, dy=ymax-ymin||1;
  const sx=(width-56)/dx, sy=(height-54)/dy;
  const fixed=["circle","petals","threads","lissajous"].includes(mode);
  const scaleX=fixed?Math.min(sx,sy):sx, scaleY=fixed?Math.min(sx,sy):sy;
  const xy=(x,y)=>[width/2+(x-(xmin+xmax)/2)*scaleX,height/2-(y-(ymin+ymax)/2)*scaleY];
  ctx.fillStyle=ctx.strokeStyle=accent;

  if(mode==="bifurcation") {
    const key=["bifurcation",canvas.width,canvas.height].join("/");
    const image=framedLayer(canvas,cache,key,layer=>{
      for(let i=0;i<460;i++) {
        const r=2.5+1.5*i/459;
        layer.fillStyle=`hsl(${20+240*i/459} 55% 38%)`;
        layer.globalAlpha=.31;
        let x=.421;
        for(let j=0;j<460;j++) {
          x=r*x*(1-x);
          if(j>=404) layer.fillRect(...xy(r,x),1.4,1.4);
        }
      }
    });
    ctx.drawImage(image,0,0,width,height);
    ctx.fillStyle="#963f3522";
    ctx.fillRect(xy(parameter,0)[0]-4,14,8,height-28);
    ctx.fillStyle=accent;
    ctx.fillText(`r = ${parameter.toFixed(2)}`,Math.min(xy(parameter,0)[0]+7,width-75),18);
  } else if(mode==="zeros") {
    line(ctx,[xy(xmin,0),xy(xmax,0)]);
    for(let i=1;i<data.length;i++) {
      const [x,y]=xy(data[i-1].x,0);
      const [end]=xy(data[i].x,0);
      const radius=(end-x)/2;
      ctx.strokeStyle=i===index?"#b85538":accent;
      ctx.globalAlpha=i===index?1:.25;
      ctx.lineWidth=i===index?2.5:1.1;
      ctx.beginPath();
      ctx.ellipse(x+radius,y,radius,Math.min(radius*3.1,height*.3),0,Math.PI,2*Math.PI);
      ctx.stroke();
    }
    ctx.globalAlpha=.7;
    ctx.strokeStyle=accent;
    ctx.lineWidth=1;
    data.forEach(p=>line(ctx,[xy(p.x,-.08),xy(p.x,.08)]));
    ctx.globalAlpha=1;
    if(colors.mark){
      ctx.save();
      ctx.font="bold "+Math.min(width*.11,height*.17)+"px Arial";
      ctx.fillStyle="#191815";
      ctx.fillText(active.x.toFixed(3),14,height*.23);
      ctx.restore();
    }
    ctx.fillText("t  →",width-48,height/2+31);
    ctx.fillText(`t = ${active.x.toFixed(3)}`,Math.min(xy(active.x,0)[0],width-91),height/2+50);
  } else if(mode==="petals") {
    for(const step of [8,13]) {
      ctx.strokeStyle=step===8?"#b15470":"#834356";
      ctx.globalAlpha=.30;
      for(let offset=0;offset<step;offset++) line(ctx,data.filter((_,i)=>i%step===offset).map(p=>xy(p.x,p.y)));
    }
    ctx.globalAlpha=.82;
    ctx.strokeStyle="#a25132";
    ctx.lineWidth=1.6;
    const prev=data[Math.max(0,index-1)];
    line(ctx,[xy(prev.x,prev.y),xy(0,0),xy(active.x,active.y)]);
    const [cx,cy]=xy(0,0);
    ctx.lineWidth=1.1;
    data.forEach((p,i)=>{
      const [x,y]=xy(p.x,p.y);
      const angle=Math.atan2(y-cy,x-cx);
      ctx.strokeStyle=i===index?"#a25132":accent;
      ctx.globalAlpha=i===index?1:i<index?.62:.32;
      ctx.beginPath();
      ctx.ellipse(x,y,3+i*.048,1.8+i*.021,angle+.45,0,Math.PI*2);
      ctx.stroke();
      if(colors.mark && i<=index){
        ctx.fillStyle=i===index?"#cc301a":"#b45169";
        ctx.globalAlpha=i===index?1:.45;
        ctx.fill();
      }
    });
    ctx.globalAlpha=1;
    ctx.fillText("GOLDEN ANGLE ≈ 137.5°",colors.mark?28:12,height-12);
  } else if(mode==="threads") {
    for(const [remainder,color] of [[1,"#906533"],[3,"#bf6a53"],[5,"#59808b"],[7,"#75669a"]]) {
      ctx.globalAlpha=.38;
      ctx.strokeStyle=color;
      line(ctx,data.filter(p=>p.prime%8===remainder).map(p=>xy(p.x,p.y)));
    }
    ctx.globalAlpha=1;
    ctx.strokeStyle=accent;
    ctx.lineWidth=2;
    line(ctx,data.slice(Math.max(0,index-1),index+1).map(p=>xy(p.x,p.y)));
    ctx.fillText("PRIME RESIDUES MOD 8",12,height-12);
  } else if(mode==="fourier") {
    ctx.strokeStyle="#b13224";
    ctx.setLineDash([6,5]);
    const target=[[0,1]];
    for(let phase=Math.PI;phase<xmax;phase+=Math.PI) {
      const level=target.at(-1)[1];
      target.push([phase,level],[phase,-level]);
    }
    target.push([xmax,target.at(-1)[1]]);
    line(ctx,target.map(p=>xy(...p)));
    ctx.setLineDash([]);
    ctx.globalAlpha=.28;
    for(const k of active.harmonics) line(ctx,data.map(p=>xy(p.x,4*Math.sin(k*p.x)/(Math.PI*k))));
    ctx.globalAlpha=1;
    ctx.strokeStyle=accent;
    ctx.lineWidth=2.5;
    line(ctx,data.map(p=>xy(p.x,p.y)));
    if(colors.mark){
      ctx.strokeStyle="#cc301a";
      line(ctx,data.slice(Math.max(0,index-10),index+1).map(p=>xy(p.x,p.y)));
    }
    ctx.fillText(`${active.harmonics.length} ODD HARMONICS`,12,19);
  } else if(mode==="lorenz") {
    const key=["lorenz",canvas.width,canvas.height].join("/");
    const image=framedLayer(canvas,cache,key,layer=>{
      layer.globalAlpha=.6;
      for(let i=1;i<trace.length;i++) {
        layer.strokeStyle="#171715";
        line(layer,[xy(...trace[i-1]),xy(...trace[i])]);
      }
    });
    ctx.drawImage(image,0,0,width,height);
    ctx.strokeStyle=accent;
    ctx.lineWidth=2.3;
    const tail=data.slice(Math.max(0,index-7),index+1).flatMap(p=>p.trace);
    const next=data[index+1];
    if(colors.phase && next){
      // Use the integrator's intermediate points, including reversed playback.
      const forward=!colors.reverse;
      const segment=forward?next.trace:active.trace.slice(0,-1).reverse().concat([next.trace.at(-1)]);
      tail.push(...segment.slice(0,Math.floor(colors.phase*segment.length)));
    }
    line(ctx,tail.map(p=>xy(...p)));
    if(colors.mark) {
      colors.mark(...xy(...tail.at(-1)));
      ctx.fillStyle=accent;
      dot(ctx,...xy(...tail.at(-1)),4);
      return;
    }
  } else if(mode==="circle") {
    ctx.strokeStyle=grid;
    line(ctx,[xy(-1.2,0),xy(1.2,0)]);
    line(ctx,[xy(0,-1.2),xy(0,1.2)]);
    ctx.strokeStyle=accent;
    line(ctx,[...trace.map(p=>xy(...p)),xy(1,0)]);
    ctx.lineWidth=2;
    line(ctx,[xy(0,0),xy(active.x,active.y)]);
    ctx.setLineDash([4,4]);
    line(ctx,[xy(active.x,0),xy(active.x,active.y),xy(0,active.y)]);
    ctx.setLineDash([]);
    ctx.fillText("−1",...xy(-1.1,-.12));
    ctx.fillText("Re",...xy(1.07,-.12));
    ctx.fillText("Im",...xy(.06,1.14));
  } else if(mode==="lissajous") {
    const compact=width<540;
    const position=(x,y)=>compact?[width*.5+x*width*.33,height*.36-y*height*.29]:[width*.35+x*width*.27,height*.5-y*height*.36];
    const curve=data.map(p=>position(p.x,p.y));
    ctx.globalAlpha=.44;
    line(ctx,[...curve,curve[0]]);
    ctx.globalAlpha=1;
    ctx.lineWidth=2;
    line(ctx,curve.slice(Math.max(0,index-18),index+1));
    dot(ctx,...curve[index],5);
    colors.mark?.(...curve[index]);
    for(const [j,axis] of ["x","y"].entries()) {
      const left=compact?24+j*(width/2-7):width*.69, span=compact?width/2-33:width*.28;
      const mid=compact?height*.82:height*(.29+.41*j);
      const amp=height*(compact?.09:.115);
      ctx.strokeStyle=j?"#a26653":accent;
      const points=data.map((p,i)=>[left+span*i/(data.length-1),mid-amp*p[axis]]);
      line(ctx,points);
      dot(ctx,...points[index],3);
      ctx.fillText(`${axis}(θ)`,left,mid+amp+15);
    }
    return;
  }

  colors.mark?.(...xy(active.x,active.y));
  ctx.fillStyle=paper;
  dot(ctx,...xy(active.x,active.y),7);
  ctx.fillStyle=accent;
  dot(ctx,...xy(active.x,active.y),4);
}

export function chart(canvas,data,index,{accent,grid}) {
  const {ctx,width,height}=surface(canvas);
  const min=Math.min(...data.map(p=>p.value)), max=Math.max(...data.map(p=>p.value));
  const pts=data.map((p,i)=>[10+(width-20)*i/(data.length-1),height-12-(height-24)*(max===min?.5:(p.value-min)/(max-min))]);
  ctx.strokeStyle=grid;
  line(ctx,[[10,height/2],[width-10,height/2]]);
  ctx.fillStyle=ctx.strokeStyle=accent;
  ctx.globalAlpha=.65;
  line(ctx,pts);
  ctx.globalAlpha=1;
  const [x,y]=pts[index];
  line(ctx,[[x,4],[x,height-4]]);
  dot(ctx,x,y,4);
}
