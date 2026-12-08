import {works,score} from "./mathematics.js";
import {Player} from "./audio.js";
import {artwork,chart} from "./art.js";

const byId=id=>document.getElementById(id);
const ui=Object.fromEntries(["theme","arrangement","background","catalog","exhibit","title","discipline","description","equation","art","chart","chart-label","coords","frequency","play","restart","seek","position","previous","next","volume","speed","timbre","voices","parameter","parameter-row","parameter-label","parameter-value","reset","immersive","audio-error"].map(id=>[id,byId(id)]));
const player=new Player();
const cache={};
const settings=()=>({volume:Number(ui.volume.value),timbre:ui.timbre.value,voices:Number(ui.voices.value),arrangement:ui.arrangement.value});
let selected, work, data, parameter, lastDraw=-1;
let starting=false;

function draw(force=false) {
  const index=Math.max(0,Math.min(data.length-1,Math.floor(player.cursor+1e-6)));
  if(index===lastDraw&&!force) return;
  lastDraw=index;
  const colors=getComputedStyle(document.body);
  const palette={accent:colors.getPropertyValue("--accent").trim(),grid:colors.getPropertyValue("--grid").trim(),paper:colors.getPropertyValue("--paper").trim()};
  artwork(ui.art,work,data,index,parameter,palette,cache);
  if(!document.fullscreenElement) chart(ui.chart,data,index,palette);
  ui.coords.textContent=data[index].label;
  ui.frequency.textContent=`${data[index].hz.toFixed(1)} Hz`;
  ui.seek.value=index;
  ui.seek.setAttribute("aria-valuetext",`Sample ${index+1} of ${data.length}`);
  ui.position.textContent=`${index+1} / ${data.length}`;
}

function updateTheme() {
  const dark=document.body.classList.contains("dark");
  document.body.style.setProperty("--accent",dark?work.bright:work.color);
  ui.theme.setAttribute("aria-pressed",String(dark));
  ui.theme.textContent=dark?"Light mode":"Dark mode";
  draw(true);
}

function updateScore() {
  data=score(work,parameter,ui.arrangement.value);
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
  try { await player.play(); }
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
  selected=(index+works.length)%works.length;
  work=works[selected];
  ui.title.textContent=work.name;
  ui["background"].hidden=work.mode!=="coffee";
  ui.art.setAttribute("aria-label",work.mode==="coffee"?"Coffee surface with cream ribbons, a moving tracer and an off-center fixed point":"Mathematical structure with current sample highlighted");
  ui.discipline.textContent=work.subject;
  ui.description.textContent=work.description;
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
  updateTheme();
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
ui.restart.onclick=()=>reposition(0);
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
  ui.volume.value=.45;
  ui.speed.value=player.speed=1;
  ui.timbre.value="sine";
  ui.arrangement.value="ensemble";
  ui.voices.value=3;
  if(work.parameter) ui.parameter.value=parameter=work.parameter[4];
  updateScore();
});
ui.theme.onclick=()=>{
  document.body.classList.toggle("dark");
  updateTheme();
};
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
