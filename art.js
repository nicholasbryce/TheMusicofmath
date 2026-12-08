import {escape,stir} from "./mathematics.js";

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

function coffee(ctx,width,height,progress,strength) {
  const r=Math.min(width,height)*.418;
  ctx.translate(width*.5,height*.51);
  ctx.scale(r,r);
  const circle=radius=>{
    ctx.beginPath();
    ctx.arc(0,0,radius,0,Math.PI*2);
  };
  ctx.shadowColor="#27120e66";
  ctx.shadowBlur=26;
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
  ctx.fillStyle=roast;
  ctx.fillRect(-1,-1,2,2);

  for(let ribbon=0;ribbon<26;ribbon++) {
    const offset=(ribbon-12.5)*.026;
    const path=Array.from({length:145},(_,i)=>{
      const x=-.94+1.88*i/144;
      const y=offset+.089*Math.sin(x*3.4+ribbon*.21);
      return stir(x,y,strength,progress);
    });
    ctx.lineCap="round";
    ctx.strokeStyle=ribbon%5===0?"#f2ce9f":"#db9a6c";
    ctx.globalAlpha=.13+.31*Math.sin(Math.PI*(ribbon+1)/27);
    ctx.lineWidth=ribbon%5===0?.019:.007;
    line(ctx,path);
  }
  ctx.globalAlpha=.8;
  ctx.strokeStyle="#f7deac";
  ctx.lineWidth=.009;
  ctx.setLineDash([.018,.026]);
  const trail=Array.from({length:65},(_,i)=>stir(-.31,.24,strength,i/64*progress));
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

export function artwork(canvas,work,data,index,parameter,colors,cache) {
  const {ctx,width,height}=surface(canvas);
  const {accent,grid,paper}=colors;
  if(work.mode==="coffee") {
    coffee(ctx,width,height,data[index].progress,parameter);
    return;
  }
  ctx.strokeStyle=grid;
  if(["line","circle","zeros","bifurcation"].includes(work.mode)) {
    line(ctx,[[width/2,12],[width/2,height-12]]);
    line(ctx,[[12,height/2],[width-12,height/2]]);
  }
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
  const fixed=["circle","petals","threads","fractal"].includes(work.mode);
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
          const n=escape(x,y,parameter,true);
          if(n<3) continue;
          const band=.5+.5*Math.cos(2.1*Math.sqrt(Math.max(0,n)));
          layerCtx.fillStyle=n>=parameter?accent:`hsl(${23+36*band}, ${54+22*band}%, ${43+22*band}%)`;
          layerCtx.globalAlpha=n>=parameter?.96:Math.min(.88,.21+(n/parameter)*.8);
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
  } else if(work.mode==="petals") {
    const [cx,cy]=xy(0,0);
    ctx.lineWidth=1.25;
    data.forEach((p,i)=>{
      const [x,y]=xy(p.x,p.y);
      const angle=Math.atan2(y-cy,x-cx);
      ctx.globalAlpha=i===index?1:i<index?.45:.15;
      ctx.beginPath();
      ctx.ellipse(x,y,5+i*.055,2+i*.022,angle+.45,0,Math.PI*2);
      ctx.stroke();
    });
    ctx.globalAlpha=1;
  } else if(work.mode==="threads") {
    for(let gap=1;gap<=8;gap++) {
      ctx.globalAlpha=.19;
      line(ctx,data.filter((_,i)=>i%8===gap-1).map(p=>xy(p.x,p.y)));
    }
    ctx.globalAlpha=.9;
    ctx.lineWidth=1.7;
    line(ctx,data.slice(Math.max(0,index-17),index+1).map(p=>xy(p.x,p.y)));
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
