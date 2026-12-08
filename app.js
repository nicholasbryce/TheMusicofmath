import {works,score,defaultSamples,minSamples,maxSamples} from "./mathematics.js";
import {fractalPlane,fractalTrack,routes} from "./fractal.js";
import {guides} from "./guides.js";
import {Player} from "./audio.js";
import {artwork,chart} from "./art.js";

const byId=id=>document.getElementById(id);
const ui=Object.fromEntries(["length-form","length","duration","fractal-tools","route","mapping","mapping-hint","guide-copy","guide-link","arrangement","background","catalog","exhibit","title","discipline","description","equation","art","chart","chart-label","coords","frequency","play","restart","loop","seek","position","previous","next","volume","speed","timbre","voices","parameter","parameter-row","parameter-label","parameter-value","reset","immersive","audio-error"].map(id=>[id,byId(id)]));
const player=new Player();
const cache={};
const settings=()=>({volume:Number(ui.volume.value),timbre:ui.timbre.value,voices:Number(ui.voices.value),arrangement:ui.arrangement.value});
let selected, work, data, parameter, lastDraw=-1;
let starting=false;
let customPath, drawing;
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

function draw(force=false) {
  const index=Math.max(0,Math.min(data.length-1,Math.floor(player.cursor+1e-6)));
  if(index===lastDraw&&!force) return;
  lastDraw=index;
  const colors=getComputedStyle(document.body);
  const palette={accent:colors.getPropertyValue("--accent").trim(),grid:colors.getPropertyValue("--grid").trim(),paper:colors.getPropertyValue("--paper").trim()};
  artwork(ui.art,work,data,index,parameter,palette,cache,drawing?.points);
  if(!document.fullscreenElement) chart(ui.chart,data,index,palette);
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
  const raw=fractal?fractalTrack(path,parameter,ui.mapping.value,sampleCount()):undefined;
  data=score(work,parameter,ui.arrangement.value,sampleCount(),raw);
  if(fractal) {
    const [metric,hint]=mappings[ui.mapping.value];
    ui["chart-label"].textContent=metric;
    ui["mapping-hint"].textContent=`Drag to draw a path, then press Play. ${hint}`;
  }
  if(work.mode==="zeros") ui["guide-copy"].textContent=`${guides.zeros[0]} The display uses the first ${data.length.toLocaleString("en-US")} zeros.`;
  ui.seek.max=data.length-1;
  ui["parameter-value"].textContent=parameter??"";
}

function transport() {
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
  ui.length.value=sampleCount();
  ui.title.textContent=work.name;
  ui["background"].hidden=work.mode!=="coffee";
  ui.art.setAttribute("aria-label",work.mode==="coffee"?"Coffee surface with cream ribbons, a moving tracer and an off-center fixed point":"Mathematical structure with current sample highlighted");
  ui.discipline.textContent=work.subject;
  ui.description.textContent=work.description;
  const [copy,source,url]=guides[work.mode];
  ui["guide-copy"].textContent=copy;
  ui["guide-link"].textContent=source;
  ui["guide-link"].href=url;
  const fractal=work.mode==="fractal";
  ui["fractal-tools"].hidden=!fractal;
  ui.art.classList.toggle("draw-mode",fractal);
  if(fractal) ui.art.setAttribute("aria-label","Interactive Mandelbrot set. Drag to draw, or choose a preset path above.");
  document.body.style.setProperty("--accent",work.color);
  ui.equation.textContent=work.equation;
  ui["chart-label"].textContent=work.metric;
  ui["parameter-row"].hidden=!work.parameter;
  parameter=undefined;
  if(work.parameter) {
    const [label,min,max,step,value]=work.parameter;
    ui["parameter-label"].textContent=label;
    Object.assign(ui.parameter,{min,max,step,value});
    parameter=value;
  }
  for(const [i,button] of Array.from(ui.catalog.children).entries()) button.setAttribute("aria-current",String(i===selected));
  updateScore();
  draw(true);
  transport();
}

function toggle() {
  if(player.playing||starting) {
    player.stop(Math.min(data.length-1,Math.floor(player.cursor)));
    transport();
  } else {
    if(player.position>=data.length-1) player.stop(0);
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

works.forEach((item,i)=>{
  const button=document.createElement("button");
  const number=document.createElement("span");
  number.textContent=String(i+1).padStart(2,"0");
  number.setAttribute("aria-hidden","true");
  button.append(number,item.name);
  button.onclick=()=>select(i);
  ui.catalog.append(button);
});

ui.play.onclick=toggle;
ui.length.min=minSamples;
ui.length.max=maxSamples;
ui["length-form"].onsubmit=event=>{
  event.preventDefault();
  const length=ui.length.valueAsNumber;
  if(length===sampleCount()) return;
  reposition(Math.min(length-1,Math.floor(player.cursor)),()=>{
    lengths.set(work,length);
    updateScore();
  });
};
ui.restart.onclick=()=>reposition(0);
ui.loop.onclick=()=>reposition(Math.min(data.length-1,Math.floor(player.cursor)),()=>{
  player.loop=!player.loop;
  ui.loop.setAttribute("aria-pressed",String(player.loop));
});
ui.previous.onclick=()=>select(selected-1);
ui.next.onclick=()=>select(selected+1);
ui.seek.oninput=()=>reposition(Number(ui.seek.value));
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

function pathPoint(event) {
  const rect=ui.art.getBoundingClientRect();
  return fractalPlane(rect.width,rect.height).point(event.clientX-rect.left,event.clientY-rect.top);
}

ui.art.onpointerdown=event=>{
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
select(0);
document.fonts.ready.then(()=>draw(true));
new ResizeObserver(()=>draw(true)).observe(ui.art);

function tick() {
  if(player.playing) {
    if(player.cursor>=data.length) {
      player.stop(data.length-1);
      transport();
    } else player.schedule(data,settings());
    draw();
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
