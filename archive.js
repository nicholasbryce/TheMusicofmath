import {allWorks,exhibitAccent} from "./catalogue.js";
import {score,defaultSamples} from "./mathematics.js";
import {fractalTrack,routes} from "./fractal.js";
import {artwork} from "./art.js";
import {drawExpansion} from "./expansion-art.js";

const {sin,cos,PI,sqrt}=Math;
function illustration(canvas,type){
  const ratio=Math.min(devicePixelRatio,2);
  const w=canvas.clientWidth,h=canvas.clientHeight;
  canvas.width=w*ratio;
  canvas.height=h*ratio;
  const c=canvas.getContext("2d");
  c.translate(canvas.width/2,canvas.height/2);
  const scale=ratio*Math.min(w/(type?300:430),h/(type?120:378));
  c.scale(scale,scale);
  c.strokeStyle=c.fillStyle="#161512";
  function line(count,point){
    c.beginPath();
    for(let j=0;j<=count;j++) c.lineTo(...point(j/count));
    c.stroke();
  }
  if(!type){
    c.fillStyle="#df381c";
    c.beginPath();
    c.arc(98,-55,97,0,2*PI);
    c.fill();
    c.rotate(-.26);
    c.lineWidth=.92;
    // A family of nested 2:3 torus knots in oblique projection.
    for(let j=0;j<104;j++){
      const a=j*2*PI/104;
      line(560,u=>{
        const t=u*2*PI,r=114+47*cos(3*t)+33*cos(a);
        return [r*cos(2*t),.69*r*sin(2*t)+59*sin(3*t)+31*sin(a)];
      });
    }
  }else if(type===1){
    for(let i=0;i<32;i++) line(200,u=>[282*u-141,48*sin(4*PI*u+i*.106)*sin(PI*u)**2]);
  }else if(type===2){
    for(let j=1;j<=360;j++){
      const a=PI*(3-sqrt(5))*j,r=2.95*sqrt(j);
      c.beginPath();c.ellipse(1.65*r*cos(a),r*sin(a),.9+j/86,1.45,a,0,2*PI);c.fill();
    }
  }else{
    let x=1,y=1,z=1;
    c.lineWidth=.62;
    line(5000,()=>{
      const dt=.006;
      [x,y,z]=[x+10*(y-x)*dt,y+(x*(28-z)-y)*dt,z+(x*y-8*z/3)*dt];
      return [x*6,(26-z)*2.32];
    });
  }
}
const sizes=new ResizeObserver(entries=>{
  for(const {target} of entries) illustration(target,Number(target.dataset.figure));
});
document.querySelectorAll("#figure,.sketch").forEach((canvas,i)=>{
  canvas.dataset.figure=i;
  sizes.observe(canvas);
});

function print(canvas,work){
  const value=work.parameter?.[4],length=work.defaultSamples??defaultSamples;
  const options=Object.fromEntries((work.extra??[]).map(field=>[field[0],field[5]]));
  const raw=work.mode==="fractal"?fractalTrack(routes.boundary,value,"escape",length):
    work.extra?work.generate(value,length,options):undefined;
  const data=score(work,value,"ensemble",length,raw);
  // The exhibit draws its playhead in a separate layer. Print it on the still instead.
  let marker;
  const palette={accent:exhibitAccent(work),grid:"#bdb5a7",paper:"#eeeae0",mark:(x,y)=>{marker=[x,y];}};
  const index=Math.floor(data.length*.72);
  if(work.extra) drawExpansion(canvas,work,data,index,palette);
  else artwork(canvas,work,data,index,value,palette,{});
  if(marker){
    const ctx=canvas.getContext("2d");
    ctx.save();
    ctx.globalAlpha=1;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(...marker,5,0,2*PI);
    ctx.fillStyle="#e43a1e";
    ctx.fill();
    ctx.strokeStyle=palette.paper;
    ctx.lineWidth=1.5;
    ctx.stroke();
    ctx.restore();
  }
}

const posters=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting) continue;
    const canvas=entry.target;
    posters.unobserve(canvas);
    print(canvas,allWorks.find(w=>w.mode===canvas.dataset.mode));
  }
},{rootMargin:"240px"});

for(const folder of document.querySelectorAll(".folder")){
  const button=folder.querySelector(".handle"),fold=folder.querySelector(".fold");
  const grid=folder.querySelector(".prints");
  function toggle(open){
    if(open && grid && !grid.children.length){
      allWorks.filter(w=>w.collection===folder.id).forEach((work,i)=>{
        const link=document.createElement("a");
        link.href="/"+folder.id+"?exhibit="+work.mode;
        link.innerHTML='<small>'+String(i+1).padStart(2,"0")+'　/　'+work.subject+'</small>'+
          '<canvas aria-hidden="true"></canvas><strong>'+work.name+' <span aria-hidden="true">↗</span></strong>';
        const canvas=link.querySelector("canvas");
        canvas.dataset.mode=work.mode;
        grid.append(link);
        posters.observe(canvas);
      });
    }
    button.setAttribute("aria-expanded",open);
    fold.inert=!open;
    folder.classList.toggle("open",open);
  }
  button.onclick=()=>{
    toggle(fold.inert);
    const expanded=[...document.querySelectorAll(".folder.open")].map(el=>el.id);
    const url=fold.inert && location.hash==="#"+folder.id ? location.pathname : location.href;
    history.replaceState({expanded},"",url);
  };
  if(history.state?.expanded?.includes(folder.id)) toggle(true);
  const reveal=()=>{
    if(location.hash==="#"+folder.id) toggle(true);
  };
  reveal();
  window.addEventListener("hashchange",reveal);
}
document.querySelector('a[href="#guide"]').onclick=()=>{
  if(document.querySelector("#inside-guide").inert) document.querySelector("#guide button").click();
};
