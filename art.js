import {escape} from "./mathematics.js";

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

export function artwork(canvas,work,data,index,parameter,colors,cache) {
  const {ctx,width,height}=surface(canvas);
  const {accent,grid,paper}=colors;
  ctx.strokeStyle=grid;
  for(let x=width/2%25;x<width;x+=25) line(ctx,[[x,0],[x,height]]);
  for(let y=height/2%25;y<height;y+=25) line(ctx,[[0,y],[width,y]]);
  const active=data[index];
  if(work.mode==="life") {
    const size=Math.floor(Math.min(width,height)/31);
    const left=(width-size*29)/2, top=(height-size*29)/2;
    ctx.fillStyle=accent;
    for(const [x,y] of active.frame) ctx.fillRect(left+x*size,top+y*size,size-1,size-1);
    return;
  }
  const trace=data.flatMap(p=>p.trace??[[p.x,p.y]]);
  let xmin=Math.min(...trace.map(p=>p[0])), xmax=Math.max(...trace.map(p=>p[0]));
  let ymin=Math.min(...trace.map(p=>p[1])), ymax=Math.max(...trace.map(p=>p[1]));
  if(work.mode==="fractal") [xmin,xmax,ymin,ymax]=[-2.25,1.05,-1.27,1.27];
  if(work.mode==="bifurcation") [xmin,xmax,ymin,ymax]=[2.5,4,0,1];
  if(work.mode==="zeros") [ymin,ymax]=[-1,1];
  const dx=xmax-xmin||1, dy=ymax-ymin||1;
  const sx=(width-48)/dx, sy=(height-38)/dy;
  const fixed=["circle","dots","fractal"].includes(work.mode);
  const scaleX=fixed?Math.min(sx,sy):sx, scaleY=fixed?Math.min(sx,sy):sy;
  const xy=(x,y)=>[width/2+(x-(xmin+xmax)/2)*scaleX,height/2-(y-(ymin+ymax)/2)*scaleY];
  ctx.fillStyle=ctx.strokeStyle=accent;
  if(work.mode==="fractal" || work.mode==="bifurcation") {
    const key=[width,height,accent,work.mode,parameter].join("/");
    if(cache.key!==key) {
      const layer=document.createElement("canvas");
      layer.width=canvas.width;
      layer.height=canvas.height;
      const layerCtx=layer.getContext("2d");
      layerCtx.scale(layer.width/width,layer.height/height);
      layerCtx.fillStyle=accent;
      if(work.mode==="fractal") {
        const precision=175;
        for(let i=0;i<precision;i++) for(let j=0;j<precision;j++) {
          const x=xmin+dx*i/precision, y=ymin+dy*j/precision;
          const n=escape(x,y,parameter);
          if(n<3) continue;
          layerCtx.globalAlpha=n===parameter?.9:Math.min(.68,n/parameter);
          layerCtx.fillRect(...xy(x,y),dx*scaleX/precision+.4,dy*scaleY/precision+.4);
        }
      } else {
        layerCtx.globalAlpha=.36;
        for(let i=0;i<420;i++) {
          const r=2.5+1.5*i/419;
          let x=.421;
          for(let j=0;j<400;j++) {
            x=r*x*(1-x);
            if(j>=315) layerCtx.fillRect(...xy(r,x),1.2,1.2);
          }
        }
      }
      cache.key=key;
      cache.layer=layer;
    }
    ctx.drawImage(cache.layer,0,0,width,height);
  } else if(work.mode==="zeros") {
    line(ctx,[xy(xmin,0),xy(xmax,0)]);
    data.forEach(p=>line(ctx,[xy(p.x,-.12),xy(p.x,.12)]));
  } else if(work.mode==="dots") {
    ctx.globalAlpha=.38;
    data.forEach((p,i)=>dot(ctx,...xy(p.x,p.y),i<=index?2.9:1.5));
    ctx.globalAlpha=1;
  } else {
    if(work.mode==="circle") {
      ctx.globalAlpha=.35;
      line(ctx,[xy(-1.15,0),xy(1.15,0)]);
      line(ctx,[xy(0,-1.15),xy(0,1.15)]);
    }
    ctx.globalAlpha=.36;
    line(ctx,trace.map(p=>xy(...p)));
    ctx.globalAlpha=1;
    ctx.lineWidth=1.6;
    const trail=data.slice(Math.max(0,index-15),index+1).flatMap(p=>p.trace??[[p.x,p.y]]);
    line(ctx,trail.map(p=>xy(...p)));
    if(work.mode==="circle") line(ctx,[xy(0,0),xy(active.x,active.y)]);
  }
  ctx.fillStyle=paper;
  dot(ctx,...xy(active.x,active.y),8);
  ctx.fillStyle=accent;
  dot(ctx,...xy(active.x,active.y),4.7);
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
