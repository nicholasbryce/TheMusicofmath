import {score,defaultSamples,minSamples,maxSamples} from "./mathematics.js";
import {fractalPlane,fractalTrack,routes} from "./fractal.js";
import {guides} from "./guides.js";
import {Player} from "./audio.js";
import {artwork,chart} from "./art.js";
import {technicalNotes} from "./expansion.js";
import {drawExpansion,expansionChart} from "./expansion-art.js";
import {configureScore,setupStudio,studioSettings,setSources,studioReadout} from "./studio.js";
import {exportComposition} from "./exports.js";

import {allWorks} from "./catalogue.js";
const collections={
  pure:{title:"Pure Mathematics",path:"/pure"},
  physics:{title:"Mathematical Physics",path:"/physics"}
};
const currentCollection=()=>location.pathname.replace(/\/$/,"")==="/physics"?"physics":"pure";
let collection,works;
const byId=id=>document.getElementById(id);
const ui=Object.fromEntries(["length-form","length","duration","fractal-tools","route","mapping","mapping-hint","guide-copy","guide-link","arrangement","background","catalog","exhibit","title","discipline","description","equation","art","chart","chart-label","coords","frequency","play","restart","loop","seek","position","previous","next","volume","speed","timbre","voices","parameter","parameter-row","parameter-label","parameter-value","reset","immersive","audio-error"].map(id=>[id,byId(id)]));
const player=new Player();
const scope=byId("scope");
let wave,scopeAt=0;
const cache={};
const comparisonCache={};
const settings=()=>({volume:Number(ui.volume.value),timbre:ui.timbre.value,voices:Number(ui.voices.value),arrangement:ui.arrangement.value,studio:studioSettings()});
let selected, work, data, parameter, lastDraw=-1;
let starting=false;
let customPath, drawing;
const extrasByWork=new Map();
let extras={};
let comparisonData;
let lifeSeed;
let lifeFinished=false;
const usedLifeSeeds=new Set();
function newLifeSeed() {
  do {lifeSeed=crypto.getRandomValues(new Uint32Array(1))[0];}
  while(usedLifeSeeds.has(lifeSeed));
  usedLifeSeeds.add(lifeSeed);
  lifeFinished=false;
}
const lengths=new Map();
const defaultLength=()=>work.defaultSamples??defaultSamples;
const sampleCount=()=>lengths.get(work)??defaultLength();
const mappings={
  escape:["Escape iterations (capped)","Slower escapes play higher notes."],
  radius:["Final orbit radius (capped at 4)","A larger final distance from the origin plays a higher note."],
  height:["Imaginary coordinate","Points higher on the page play higher notes."]
};

function formatTime(seconds) {
  const whole=Math.round(seconds);
  return `${Math.floor(whole/60)}:${String(whole%60).padStart(2,"0")}`;
}

const knotDot=document.querySelector(".knot circle");
const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");

const desk=byId("desk"),compact=matchMedia("(max-width:890px)");
function placeDesk(){
  if(compact.matches){
    document.querySelector(".transport").after(desk);
    byId("index-drawer").open=false;
  }else{
    ui.exhibit.before(desk);
    if(!desk.querySelector("details[open]")) byId("index-drawer").open=true;
  }
}
placeDesk();
compact.addEventListener("change",placeDesk);
const strike=byId("strike");
function mark(x,y){
  strike.hidden=false;
  strike.style.left=x+"px";
  strike.style.top=y+"px";
}
let frameAt=0;
function draw(force=false) {
  // Follow the 2:3 Lissajous curve once every 32 audio samples.
  if(!reducedMotion.matches) {
    const beat=player.cursor%1;
    strike.style.setProperty("--pulse",player.playing?1+beat*1.8:1);
    strike.style.setProperty("--fade",player.playing?1-beat:.8);
    const phase=.43+player.cursor*Math.PI/16;
    knotDot.setAttribute("cx",24+18*Math.sin(2*phase));
    knotDot.setAttribute("cy",24+17*Math.sin(3*phase));
  }
  const index=Math.max(0,Math.min(data.length-1,Math.floor(player.cursor+1e-6)));
  const repeat=index===lastDraw&&!force;
  const flowing=player.playing && !reducedMotion.matches && !drawing &&
    (work.mode==="coffee" || work.mode==="lorenz");
  const now=performance.now();
  if(repeat && (!flowing || now-frameAt<30)) return;
  frameAt=now;
  lastDraw=index;
  const colors=getComputedStyle(document.body);
  const palette={accent:colors.getPropertyValue("--accent").trim(),grid:colors.getPropertyValue("--grid").trim(),paper:colors.getPropertyValue("--paper").trim()};
  strike.hidden=true;
  const {direction}=studioSettings();
  const reverse=direction==="reverse" || (direction==="pingpong" && index>=data.length/2);
  const live={...palette,mark,reverse,phase:flowing?player.cursor%1:0};
  if(work.extra) drawExpansion(ui.art,work,data,index,live);
  else artwork(ui.art,work,data,index,parameter,live,cache,drawing?.points);
  if(repeat) return;
  if(!document.fullscreenElement && !(work.extra&&expansionChart(ui.chart,work,data,index,palette))) chart(ui.chart,data,index,palette);
  if(comparisonData) {
    const alternate=byId("comparison-art");
    const value=byId("alt-parameter").valueAsNumber;
    if(work.extra) drawExpansion(alternate,work,comparisonData,index,palette);
    else artwork(alternate,work,comparisonData,index,value,palette,comparisonCache);
    byId("comparison-readout").textContent=`${comparisonData[index].label} · ${comparisonData[index].hz.toFixed(1)} Hz`;
  }
  studioReadout(data[index]);
  ui.coords.textContent=data[index].label;
  ui.frequency.textContent=`${data[index].hz.toFixed(1)} Hz`;
  ui.seek.value=index;
  ui.seek.setAttribute("aria-valuetext",`Sample ${index+1} of ${data.length}`);
  ui.duration.textContent=`${formatTime(data.length*player.duration/player.speed)} total`;
  ui.position.textContent=`${index+1} / ${data.length}`;
}

function updateScore() {
  const fractal=work.mode==="fractal";
  const path=ui.route.value==="custom"?customPath:routes[ui.route.value];
  const isLife=work.mode==="life";
  const raw=isLife?work.generate(parameter,sampleCount(),{seed:lifeSeed,sparks:byId("life-sparks").checked}):fractal?fractalTrack(path,parameter,ui.mapping.value,sampleCount()):work.extra?work.generate(parameter,sampleCount(),extras):undefined;
  if(isLife) byId("life-seed").textContent=`Seed ${lifeSeed}`;
  const scored=score(work,parameter,ui.arrangement.value,sampleCount(),raw);
  setSources(scored);
  data=configureScore(scored,ui.arrangement.value,studioSettings());
  comparisonData=undefined;
  if(work.parameter&&work.mode!=="reaction"&&byId("compare").checked) {
    const value=byId("alt-parameter").valueAsNumber;
    const alternative=fractal?fractalTrack(path,value,ui.mapping.value,sampleCount()):work.generate(value,sampleCount(),extras);
    const alternativeScore=score(work,value,ui.arrangement.value,sampleCount(),alternative);
    comparisonData=configureScore(alternativeScore,ui.arrangement.value,studioSettings());
    data=data.map((p,i)=>({...p,comparisonHz:comparisonData[i].hz,pan:-.46}));
  }
  byId("comparison-panel").hidden=!comparisonData;
  if(fractal) {
    const [metric,hint]=mappings[ui.mapping.value];
    ui["chart-label"].textContent=metric;
    ui["mapping-hint"].textContent=`Drag to draw a path, then press Play. ${hint}`;
  }
  if(work.mode==="zeros") ui["guide-copy"].textContent=`${guides.zeros[0]} The display uses the first ${data.length.toLocaleString("en-US")} zeros.`;
  if(work.mode==="morse") ui["chart-label"].textContent=extras.diagnostic?"Discrete magnitude spectrum":"Circular autocovariance by lag";
  ui.seek.max=data.length-1;
  ui["parameter-value"].textContent=parameter??"";
}

function transport() {
  if(!player.playing) drawScope();
  if(!player.playing){strike.style.setProperty("--pulse",1);strike.style.setProperty("--fade",.8);}
  ui.play.textContent=player.playing?"Ⅱ Pause":"▶ Play";
}

async function start() {
  if(starting) return;
  starting=true;
  ui["audio-error"].hidden=true;
  try { await player.play(data.length); }
  catch {
    ui["audio-error"].textContent="Audio could not start. Check your browser’s sound settings and try again.";
    ui["audio-error"].hidden=false;
  } finally {
    starting=false;
    transport();
  }
}

function select(index) {
  player.stop(0);
  drawing=undefined;
  selected=(index+works.length)%works.length;
  work=works[selected];
  const isLife=work.mode==="life";
  const pageURL=new URL(location.href);
  if(pageURL.searchParams.get("exhibit")!==work.mode && (selected || pageURL.searchParams.has("exhibit"))) {
    pageURL.searchParams.set("exhibit",work.mode);
    history.replaceState(history.state,"",pageURL);
  }
  byId("life-controls").hidden=!isLife;
  if(isLife) newLifeSeed();
  ui.length.value=sampleCount();
  extras=extrasByWork.get(work)??Object.fromEntries((work.extra??[]).map(([id,,,,,value])=>[id,value]));
  extrasByWork.set(work,extras);
  renderParameters();
  ui.title.textContent=work.name;
  ui["background"].hidden=work.mode!=="coffee";
  ui.art.setAttribute("aria-label",work.mode==="coffee"?"Coffee surface with cream ribbons, a moving tracer and an off-center fixed point":"Mathematical structure with current sample highlighted");
  document.body.dataset.collection=collection;
  byId("plate").textContent=String(selected+1).padStart(2,"0");
  byId("kanji").textContent=collection==="pure"?"純粋数学":"数理物理学";
  ui.discipline.textContent="FIG. "+(collection==="pure"?"01":"02")+"　/　"+work.subject;
  document.body.dataset.mode=work.mode;
  ui.description.textContent=work.extra?"":work.description;
  byId("technical").hidden=!work.extra;
  byId("technical-copy").textContent=technicalNotes[work.mode]??"";
  const [copy,source,url]=guides[work.mode]??[work.guide,"Technical reference",work.reference];
  ui["guide-copy"].textContent=copy;
  ui["guide-link"].textContent=source;
  ui["guide-link"].href=url;
  const fractal=work.mode==="fractal";
  ui["fractal-tools"].hidden=!fractal;
  ui.art.classList.toggle("draw-mode",fractal);
  if(fractal) ui.art.setAttribute("aria-label","Interactive Mandelbrot set. Drag to draw, or choose a preset path above.");
  document.body.style.setProperty("--accent",({zeros:"#1b1916",petals:"#933950",lorenz:"#c63820",fourier:"#243836"})[work.mode]??work.color);
  ui.equation.textContent=work.equation;
  const diagnostics={primewaves:"First five oscillatory contributions",morse:"Circular autocovariance by lag",butterfly:"Selected energy spectrum",staircase:"Rotation number vs. Ω at current K"};
  ui["chart-label"].textContent=diagnostics[work.mode]??work.metric;
  ui["parameter-row"].hidden=!work.parameter;
  byId("comparison-controls").hidden=!work.parameter||work.mode==="reaction";
  byId("compare").checked=false;
  parameter=undefined;
  if(work.parameter) {
    const [label,min,max,step,value]=work.parameter;
    ui["parameter-label"].textContent=label;
    Object.assign(ui.parameter,{min,max,step,value});
    parameter=value;
    Object.assign(byId("alt-parameter"),{min,max,step,value:Math.max(min,value-step*3)});
  }
  for(const button of ui.catalog.querySelectorAll("button")) button.setAttribute("aria-current",String(Number(button.dataset.index)===selected));
  const current=ui.catalog.querySelector("[aria-current=true]");
  const list=ui.catalog.parentElement;
  if(current && !compact.matches && list.clientHeight){
    const top=current.getBoundingClientRect().top-list.getBoundingClientRect().top;
    if(top<0||top+current.offsetHeight>list.clientHeight) list.scrollTop+=top-list.clientHeight/2;
  }
  updateScore();
  draw(true);
  transport();
}

function toggle() {
  if(player.playing||starting) {
    player.stop(Math.min(data.length-1,Math.floor(player.cursor)));
    transport();
  } else {
    if(work.mode==="life"&&lifeFinished) reposition(0,()=>{newLifeSeed();updateScore();});
    else if(player.position>=data.length-1) player.stop(0);
    void start();
  }
}

function reposition(value,change=()=>{}) {
  const resume=player.playing;
  player.stop(value);
  change();
  draw(true);
  if(resume) void start();
}

function renderParameters() {
  byId("exhibit-parameters").replaceChildren(...(work.extra??[]).map(([key,caption,min,max,step,value])=>{
    const label=document.createElement("label");
    label.textContent=caption;
    const input=document.createElement("input");
    Object.assign(input,{type:"number",min,max,step,value:extras[key]??value});
    input.dataset.parameter=key;
    input.onchange=()=>{
      const next=Number.isFinite(input.valueAsNumber)?Math.max(min,Math.min(max,input.valueAsNumber)):value;
      const normalized=step===1?Math.round(next):next;
      input.value=normalized;
      reposition(Math.min(data.length-1,Math.floor(player.cursor)),()=>{extras[key]=normalized;updateScore();});
    };
    label.append(input);
    return label;
  }));
}

function showCollection(name) {
  collection=name;
  const {title}=collections[name];
  works=allWorks.filter(work=>work.collection===name);
  byId("collection-title").textContent=title;
  document.title=`${title} | The Music of Math`;
  for(const key of Object.keys(collections)) {
    const link=byId(`${key}-page`);
    if(key===name) link.setAttribute("aria-current","page");
    else link.removeAttribute("aria-current");
  }
  ui.catalog.replaceChildren(...works.map((item,i)=>{
    const button=document.createElement("button");
    button.dataset.index=i;
    const number=document.createElement("span");
    number.textContent=String(i+1).padStart(2,"0");
    button.append(number,item.name);
    button.onclick=()=>{
      select(i);
      if(compact.matches){
        byId("index-drawer").open=false;
        ui.exhibit.scrollIntoView();
        ui.play.focus({preventScroll:true});
      }
    };
    return button;
  }));
}

function getConfig() {
  return {
    mode:work.mode,length:sampleCount(),parameter,extras:{...extras},arrangement:ui.arrangement.value,
    volume:Number(ui.volume.value),speed:player.speed,loop:player.loop,
    path:customPath,route:ui.route.value,mapping:ui.mapping.value,
    ...(work.mode==="life"?{lifeSeed,lifeSparks:byId("life-sparks").checked}:{})
  };
}

function applyConfig(config) {
  if(!config||typeof config!=="object") return;
  const target=allWorks.find(entry=>entry.mode===config.mode);
  if(!target) return;
  if(target.collection!==collection) {
    history.pushState(null,"",collections[target.collection].path);
    showCollection(target.collection);
  }
  select(works.indexOf(target));
  if(work.mode==="life"&&Number.isInteger(config.lifeSeed)&&config.lifeSeed>=0&&config.lifeSeed<=0xffffffff) {
    lifeSeed=config.lifeSeed;
    usedLifeSeeds.add(lifeSeed);
    byId("life-sparks").checked=config.lifeSparks!==false;
  }
  const nextLength=Math.max(minSamples,Math.min(maxSamples,Math.round(Number(config.length)||defaultLength())));
  lengths.set(work,nextLength);
  ui.length.value=nextLength;
  if(work.parameter&&Number.isFinite(config.parameter)) {
    const [,min,max,step]=work.parameter;
    parameter=min+Math.round((Math.max(min,Math.min(max,config.parameter))-min)/step)*step;
    ui.parameter.value=parameter;
  }
  for(const [key,,min,max,step] of work.extra??[]) {
    const v=config.extras?.[key];
    if(Number.isFinite(v)) extras[key]=min+Math.round((Math.max(min,Math.min(max,v))-min)/step)*step;
  }
  if(["ensemble","direct","ambient","experimental"].includes(config.arrangement)) ui.arrangement.value=config.arrangement;
  if(Number.isFinite(config.volume)) ui.volume.value=Math.max(0,Math.min(1,config.volume));
  if([.5,1,1.5,2].includes(config.speed)) ui.speed.value=player.speed=config.speed;
  player.loop=config.loop===true;
  ui.loop.setAttribute("aria-pressed",String(player.loop));
  if(Array.isArray(config.path)&&config.path.length>=2&&config.path.length<=10000&&config.path.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<=3))) {
    customPath=config.path;
    ui.route.querySelector('[value="custom"]').disabled=false;
  }
  if(Object.hasOwn(routes,config.route)||config.route==="custom"&&customPath) ui.route.value=config.route;
  if(Object.hasOwn(mappings,config.mapping)) ui.mapping.value=config.mapping;
  renderParameters();
  updateScore();draw(true);
}

setupStudio({
  onChange:studio=>{
    if(!work) return;
    const oldLength=data.length;
    const position=studio.direction==="pingpong"?Math.min(sampleCount()-1,Math.floor(player.cursor)):Math.min(sampleCount()-1,oldLength-1,Math.floor(player.cursor));
    reposition(position,()=>{
      player.duration=.22*136/studio.bpm*2/studio.subdivision;
      updateScore();
    });
  },
  getConfig,applyConfig,
  getExport:()=>({data,canvas:ui.art,name:work.name,settings:settings(),duration:player.duration,speed:player.speed}),
  exportFile:exportComposition
});
player.duration=.22*136/studioSettings().bpm*2/studioSettings().subdivision;

ui.play.onclick=toggle;
ui.length.min=minSamples;
ui.length.max=maxSamples;
ui["length-form"].onsubmit=event=>{
  event.preventDefault();
  const length=ui.length.valueAsNumber;
  if(length===sampleCount()) return;
  reposition(Math.min(length-1,Math.floor(player.cursor)),()=>{
    lifeFinished=false;
    lengths.set(work,length);
    updateScore();
  });
};
byId("compare").onchange=()=>reposition(Math.floor(player.cursor),updateScore);
byId("alt-parameter").onchange=()=>{
  const input=byId("alt-parameter"),[,min,max,step,fallback]=work.parameter;
  const value=Number.isFinite(input.valueAsNumber)?input.valueAsNumber:fallback;
  input.value=min+Math.round((Math.max(min,Math.min(max,value))-min)/step)*step;
  if(byId("compare").checked) reposition(Math.floor(player.cursor),updateScore);
};
ui.restart.onclick=()=>{lifeFinished=false;reposition(0);};
byId("life-new").onclick=()=>reposition(0,()=>{newLifeSeed();updateScore();});
byId("life-sparks").onchange=()=>reposition(Math.floor(player.cursor),()=>{lifeFinished=false;updateScore();});
ui.loop.onclick=()=>reposition(Math.min(data.length-1,Math.floor(player.cursor)),()=>{
  player.loop=!player.loop;
  ui.loop.setAttribute("aria-pressed",String(player.loop));
});
ui.previous.onclick=()=>select(selected-1);
ui.next.onclick=()=>select(selected+1);
ui.seek.oninput=()=>{lifeFinished=false;reposition(Number(ui.seek.value));};
ui.speed.onchange=()=>reposition(Math.floor(player.cursor),()=>{player.speed=Number(ui.speed.value);});
ui.parameter.oninput=()=>reposition(Math.floor(player.cursor),()=>{
  parameter=Number(ui.parameter.value);
  updateScore();
});
ui.arrangement.onchange=()=>reposition(Math.floor(player.cursor),updateScore);
ui.reset.onclick=()=>reposition(0,()=>{
  lengths.delete(work);
  ui.length.value=defaultLength();
  ui.volume.value=.45;
  ui.speed.value=player.speed=1;
  ui.timbre.value="sine";
  ui.arrangement.value="ensemble";
  ui.voices.value=3;
  if(work.parameter) ui.parameter.value=parameter=work.parameter[4];
  updateScore();
});
ui.route.onchange=()=>reposition(0,updateScore);
ui.mapping.onchange=()=>reposition(Math.floor(player.cursor),updateScore);

function interactExpansion(event) {
  const rect=ui.art.getBoundingClientRect();
  const x=event.clientX-rect.left,y=event.clientY-rect.top;
  const set=values=>reposition(Math.min(sampleCount()-1,Math.floor(player.cursor)),()=>{
    Object.assign(extras,values);renderParameters();updateScore();
  });
  if(work.mode==="reaction"&&ui.art.reactionBounds) {
    const [left,top,side]=ui.art.reactionBounds;
    const a=Math.floor((x-left)*64/side),b=Math.floor((y-top)*64/side);
    if(a>=0&&b>=0&&a<64&&b<64) set({probeX:a,probeY:b,disturbance:[a,b]});
  }
  if(work.mode==="butterfly") {
    reposition(0,()=>{
      const [left,span]=ui.art.fluxBounds??[0,1];
      parameter=Math.round(Math.max(0,Math.min(1,left+span*(x-22)/(rect.width-44)))*100)/100;
      ui.parameter.value=parameter;
      extras.scan=0;renderParameters();updateScore();
    });
  }
  if(work.mode==="staircase"&&y<rect.height*.6) {
    reposition(0,()=>{
      parameter=Math.round(Math.max(0,Math.min(1.5,(rect.height*.58-y)*1.5/(rect.height*.58-22)))*100)/100;
      ui.parameter.value=parameter;
      extras.natural=Math.round(Math.max(.02,Math.min(.98,(x-18)/(rect.width-36)))*200)/200;
      renderParameters();updateScore();
    });
  }
  if(work.mode==="hopf") set({view:Math.round(x/rect.width*125)/20});
  if(["apollonian","penrose"].includes(work.mode)) {
    const r=Math.min(rect.width,rect.height)*.39;
    const u=(x-rect.width/2)/r,v=(rect.height/2-y)/r;
    let best=0,distance=Infinity;
    data.forEach((p,i)=>{
      const d=Math.hypot(p.x-u,p.y-v);
      if(d<distance) {best=i;distance=d;}
    });
    reposition(best);
  }
}

function pathPoint(event) {
  const rect=ui.art.getBoundingClientRect();
  return fractalPlane(rect.width,rect.height).point(event.clientX-rect.left,event.clientY-rect.top);
}

ui.art.onpointerdown=event=>{
  if(work.extra&&event.button===0) {
    interactExpansion(event);
    return;
  }
  if(work.mode!=="fractal"||drawing||event.button!==0) return;
  player.stop(Math.floor(player.cursor));
  transport();
  ui.art.setPointerCapture(event.pointerId);
  drawing={id:event.pointerId,points:[pathPoint(event)]};
  draw(true);
};
ui.art.onpointermove=event=>{
  if(drawing?.id!==event.pointerId) return;
  const next=pathPoint(event), last=drawing.points.at(-1);
  if(Math.hypot(next[0]-last[0],next[1]-last[1])<.01) return;
  drawing.points.push(next);
  draw(true);
};
ui.art.onpointerup=event=>{
  if(drawing?.id!==event.pointerId) return;
  const points=drawing.points;
  const next=pathPoint(event), last=points.at(-1);
  if(Math.hypot(next[0]-last[0],next[1]-last[1])>=.01) points.push(next);
  drawing=undefined;
  if(points.length<2) {
    draw(true);
    return;
  }
  customPath=points;
  ui.route.querySelector('[value="custom"]').disabled=false;
  ui.route.value="custom";
  reposition(0,updateScore);
};
const cancelDrawing=()=>{
  if(!drawing) return;
  drawing=undefined;
  draw(true);
};
ui.art.onpointercancel=cancelDrawing;
ui.art.onlostpointercapture=cancelDrawing;

ui.immersive.onclick=async()=>{
  try {
    if(document.fullscreenElement) await document.exitFullscreen();
    else await ui.exhibit.requestFullscreen();
  } catch {
    ui["audio-error"].textContent="Fullscreen is unavailable in this browser.";
    ui["audio-error"].hidden=false;
  }
};
if(!document.fullscreenEnabled) ui.immersive.hidden=true;
document.addEventListener("fullscreenchange",()=>{
  ui.immersive.textContent=document.fullscreenElement?"Exit fullscreen":"Fullscreen ↗";
  draw(true);
});
document.addEventListener("keydown",event=>{
  if(event.code==="Space"&&!event.repeat&&!event.target.closest("button,input,select,summary,a")) {
    event.preventDefault();
    toggle();
  }
});
showCollection(currentCollection());
const requestedExhibit=new URLSearchParams(location.search).get("exhibit");
select(Math.max(0,works.findIndex(item=>item.mode===requestedExhibit)));
window.addEventListener("popstate",()=>{
  const name=currentCollection();
  if(name!==collection) {
    showCollection(name);
    select(0);
  }
});
document.fonts.ready.then(()=>draw(true));
new ResizeObserver(()=>draw(true)).observe(ui.art);

function renderAudioAnalysis() {
  const canvas=byId("audio-analysis");
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h) return;
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext("2d");
  const bins=new Uint8Array(player.analyser.frequencyBinCount);
  const samples=new Float32Array(player.analyser.fftSize);
  player.analyser.getByteFrequencyData(bins);
  player.analyser.getFloatTimeDomainData(samples);
  ctx.fillStyle="#496b7850";
  bins.forEach((v,i)=>{const width=w/bins.length;ctx.fillRect(i*width,h-v*h/255,width+.4,v*h/255);});
  ctx.strokeStyle="#243e58";
  ctx.beginPath();
  samples.forEach((v,i)=>{const x=i*w/(samples.length-1),y=h/2-v*h*.45;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});
  ctx.stroke();
  const peak=samples.reduce((a,b)=>Math.max(a,Math.abs(b)),0);
  byId("audio-level").textContent=`Master peak ${peak>0?(20*Math.log10(peak)).toFixed(1):"−∞"} dBFS · ${player.scheduled.size} active generators`;
}



function drawScope(){
  const ctx=scope.getContext("2d");
  if(player.analyser){
    if(wave?.length!==player.analyser.fftSize) wave=new Float32Array(player.analyser.fftSize);
    player.analyser.getFloatTimeDomainData(wave);
  }
  ctx.clearRect(0,0,300,150);
  ctx.strokeStyle="#ff9074";
  ctx.lineWidth=3;
  ctx.beginPath();
  for(let i=0;i<300;i++){
    const v=player.playing && wave ? wave[Math.floor(i*wave.length/300)] : 0;
    ctx.lineTo(i,75-Math.max(-70,Math.min(70,v*220)));
  }
  ctx.stroke();
}
drawScope();
let analysisAt=0;
function tick(time) {
  if(player.playing && time-scopeAt>(reducedMotion.matches?250:40)){
    scopeAt=time;
    drawScope();
  }
  if(player.analyser&&time-analysisAt>80&&byId("studio").open) {
    analysisAt=time;
    renderAudioAnalysis();
  }
  if(player.playing) {
    if(player.cursor>=data.length) {
      player.stop(data.length-1);
      if(work.mode==="life") lifeFinished=true;
      transport();
    } else player.schedule(data,settings());
    draw();
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
