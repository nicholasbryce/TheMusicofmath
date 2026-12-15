export const instruments={
  classic:["Classic","subtractive","sine",.018,.14],
  piano:["Piano","additive","triangle",.006,.20,[1,2,3,5]],
  electric:["Electric piano","fm","sine",.012,.25],
  marimba:["Marimba","additive","sine",.006,.10,[1,4,10]],
  harp:["Harp","additive","triangle",.006,.33,[1,2,4,6]],
  bells:["Bells","fm","sine",.012,.42],
  strings:["Strings","subtractive","sawtooth",.11,.27],
  flute:["Flute","am","sine",.06,.16],
  analog:["Analog synth","subtractive","pulse",.015,.15],
  pad:["Atmospheric pad","wavetable","sine",.15,.38],
  metal:["Metallic percussion","granular","noise",.006,.12],
  pluck:["Plucked string","additive","triangle",.006,.25,[1,2,3,4,5]],
  bass:["Deep bass","subtractive","triangle",.01,.20],
  texture:["Electronic texture","granular","triangle",.04,.26]
};
const scales={
  none:["Unquantized",[]], major:["Major",[0,2,4,5,7,9,11]],minor:["Minor",[0,2,3,5,7,8,10]],
  pentatonic:["Major pentatonic",[0,2,4,7,9]],minorpent:["Minor pentatonic",[0,3,5,7,10]],
  chromatic:["Chromatic",[0,1,2,3,4,5,6,7,8,9,10,11]],dorian:["Dorian",[0,2,3,5,7,9,10]],
  phrygian:["Phrygian",[0,1,3,5,7,8,10]],lydian:["Lydian",[0,2,4,6,7,9,11]],
  whole:["Whole tone",[0,2,4,6,8,10]],harmonic:["Harmonic minor",[0,2,3,5,7,8,11]],
  melodic:["Melodic minor",[0,2,3,5,7,9,11]]
};
const just=[1,16/15,9/8,6/5,5/4,4/3,45/32,3/2,8/5,5/3,9/5,15/8];
const pythagorean=[1,256/243,9/8,32/27,81/64,4/3,729/512,3/2,128/81,27/16,16/9,243/128];
const numeric={octaves:[1,4,2],bpm:[40,220,136],swing:[0,.45,0],probability:[0,1,1],attack:[.005,.3,.02],release:[.03,1,.16],cutoff:[100,8000,8000],resonance:[.1,8,.8],delay:[0,.5,0],reverb:[0,.5,0],root:[0,11,0],subdivision:[1,4,2]};
const options={
  instrument:Object.keys(instruments),synthesis:["preset","subtractive","additive","fm","am","granular","wavetable"],
  scale:Object.keys(scales),tuning:["equal","just","pythagorean"],direction:["forward","reverse","pingpong"],
  rhythm:["all","euclidean","crossing","extrema"],filter:["lowpass","highpass","bandpass"]
};
const destinations={pitch:["Pitch (Hz)",30,4000,110,880],gain:["Amplitude",0,1,.1,.8],duration:["Note length (×)",.1,3,.25,1.5],pan:["Stereo position",-1,1,-1,1],cutoff:["Filter cutoff (Hz)",100,8000,180,4600],resonance:["Resonance",.1,8,.2,5],fm:["FM depth",0,1,0,.75],attack:["Attack (s)",.005,.3,.01,.18],reverb:["Reverb",0,.5,0,.45]};
const signalLabels={value:"Primary chart value",x:"X",y:"Y",z:"Z",phase:"Phase",velocity:"Display-plane speed",orientation:"Orientation",edge:"Edge length",kind:"Tile type",curvature:"Curvature",radius:"Radius",depth:"Recursion depth",bit:"Binary state",energy:"Energy",flux:"Magnetic flux",rotation:"Rotation number",concentration:"Concentration B",reaction:"Reaction rate",gradient:"Local gradient",sync:"Coherence",frequency:"Natural frequency",progress:"Stir progress",population:"Living cells",births:"Births",deaths:"Deaths",activity:"Cell turnover",added:"Spark cells added"};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const number=(value,a,b,fallback)=>Number.isFinite(Number(value))?clamp(Number(value),a,b):fallback;
const choose=(value,list)=>list.includes(value)?value:list[0];
const el=id=>document.getElementById(id);
const storageKey="music-of-math-studio-v1";
const defaults=()=>{
  const result=Object.fromEntries(Object.entries(numeric).map(([k,v])=>[k,v[2]]));
  return {...result,instrument:"classic",synthesis:"preset",scale:"none",tuning:"equal",direction:"forward",rhythm:"all",filter:"lowpass",routes:[],tracks:[]};
};

function readData() {
  try {return JSON.parse(localStorage.getItem(storageKey))??{};} catch {return {};}
}
const stored=readData();
const presets=stored.presets&&typeof stored.presets==="object"?Object.assign(Object.create(null),stored.presets):Object.create(null);
// Keep the original baseline for old saved files and explicit opt-in playback.
function recital(){
  return {...defaults(),instrument:"piano",scale:"minor",root:2,bpm:92,attack:.008,
    release:.44,reverb:.14,cutoff:4200};
}
let state=stored.active ? sanitize(stored.active) : recital();
const undo=[],redo=[];
let previousStudio=structuredClone(state);
let selectedSources=["value"];
let changed=()=>{};
let snapshot=()=>({});
let restore=()=>{};
let dataForExport=()=>({});
const keys=[...Object.keys(numeric),...Object.keys(options)];

function sanitize(raw={}) {
  const base=defaults();
  if(!raw||typeof raw!=="object") return base;
  for(const [key,[min,max,d]] of Object.entries(numeric)) base[key]=number(raw[key]??d,min,max,d);
  for(const [key,list] of Object.entries(options)) base[key]=list.includes(raw[key])?raw[key]:base[key];
  if(Array.isArray(raw.routes)) base.routes=raw.routes.slice(0,8).filter(r=>r&&Object.hasOwn(signalLabels,r.source)&&Object.hasOwn(destinations,r.target)).map(r=>{
    const [,min,max,low,high]=destinations[r.target];
    return {source:r.source,target:r.target,curve:choose(r.curve,["linear","log","exp","smooth"]),min:number(r.min,min,max,low),max:number(r.max,min,max,high),
      strength:number(r.strength,0,1,1),smooth:number(r.smooth,0,.95,0),invert:r.invert===true,quantize:r.quantize===true,enabled:r.enabled!==false};
  });
  if(Array.isArray(raw.tracks)) base.tracks=raw.tracks.slice(0,5).filter(t=>t&&typeof t==="object").map(t=>({
    source:Object.hasOwn(signalLabels,t.source)?t.source:"value",instrument:choose(t.instrument,options.instrument),volume:number(t.volume,0,.75,.28),
    synthesis:options.synthesis.includes(t.synthesis)?t.synthesis:"preset",attack:number(t.attack,.005,.3,.035),release:number(t.release,.03,1,.15),scale:choose(t.scale,options.scale),rhythm:choose(t.rhythm,["all","even","downbeat"]),pan:number(t.pan,-1,1,0),mute:t.mute===true,solo:t.solo===true
  }));
  return base;
}

function update(record=true) {
  if(record&&JSON.stringify(previousStudio)!==JSON.stringify(state)) {
    undo.push(previousStudio);
    if(undo.length>40) undo.shift();
    redo.length=0;
  }
  previousStudio=structuredClone(state);
  el("undo-studio").disabled=!undo.length;
  el("redo-studio").disabled=!redo.length;
  try {localStorage.setItem(storageKey,JSON.stringify({active:state,presets}));} catch {}
  syncListeningPreset();
  changed(state);
}
function fill(select,entries,value) {
  select.replaceChildren(...entries.map(([key,label])=>new Option(label,key)));
  select.value=String(value);
}
function field(label,type,value,attrs,callback) {
  const wrapper=document.createElement("label");
  wrapper.textContent=label;
  const input=document.createElement(type==="select"?"select":"input");
  if(type==="select") fill(input,attrs,value);
  else {
    input.type=type;
    if(type==="checkbox") input.checked=value;
    else {Object.assign(input,attrs);input.value=value;}
  }
  input.onchange=()=>callback(type==="checkbox"?input.checked:type==="select"?input.value:input.valueAsNumber);
  wrapper.append(input);
  return wrapper;
}
function button(label,callback) {
  const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=callback;return b;
}
const entries=list=>list.map(v=>[v,v]);
const sourceEntries=()=>selectedSources.map(value=>[value,signalLabels[value]]);
const instrumentEntries=Object.entries(instruments).map(([key,[name]])=>[key,name]);
const scaleEntries=Object.entries(scales).map(([key,[name]])=>[key,name]);

function renderRows() {
  const targets=Object.entries(destinations).map(([key,[name]])=>[key,name]);
  for(const [id,list] of [["routing-list",state.routes],["voice-list",state.tracks]]) {
    el(id).replaceChildren(...list.map((item,i)=>{
      const row=document.createElement("div");row.className="studio-row";
      const setter=key=>value=>{if(value!==""&&!Number.isNaN(value)){item[key]=value;update();}};
      const source=field("Source","select",item.source,sourceEntries(),setter("source"));
      if(!selectedSources.includes(item.source)) {
        const missing=new Option(`${signalLabels[item.source]} (inactive here)`,item.source,true,true);
        missing.disabled=true;source.querySelector("select").add(missing);
      }
      row.append(source);
      if(id==="routing-list") {
        const [,min,max,low,high]=destinations[item.target];
        row.append(field("Destination","select",item.target,targets,value=>{Object.assign(item,{target:value,min:destinations[value][3],max:destinations[value][4]});renderRows();update();}),
          field("Curve","select",item.curve,entries(["linear","log","exp","smooth"]),setter("curve")),
          field("Min","number",item.min,{min,max,step:"any"},v=>setter("min")(number(v,min,max,low))),
          field("Max","number",item.max,{min,max,step:"any"},v=>setter("max")(number(v,min,max,high))),
          field("Strength","range",item.strength,{min:0,max:1,step:.05},setter("strength")),
          field("Smoothing","range",item.smooth,{min:0,max:.95,step:.05},setter("smooth")),
          ...["invert","quantize","enabled"].map(k=>field(k[0].toUpperCase()+k.slice(1),"checkbox",item[k],{},setter(k))));
      } else {
        row.append(field("Instrument","select",item.instrument,instrumentEntries,setter("instrument")),
          field("Scale","select",item.scale,scaleEntries,setter("scale")),
          field("Synthesis","select",item.synthesis,entries(options.synthesis),setter("synthesis")),
          field("Attack","range",item.attack,{min:.005,max:.3,step:.005},setter("attack")),
          field("Release","range",item.release,{min:.03,max:1,step:.01},setter("release")),
          field("Rhythm","select",item.rhythm,entries(["all","even","downbeat"]),setter("rhythm")),
          field("Volume","range",item.volume,{min:0,max:.75,step:.01},setter("volume")),
          field("Pan","range",item.pan,{min:-1,max:1,step:.05},setter("pan")),
          ...["mute","solo"].map(k=>field(k[0].toUpperCase()+k.slice(1),"checkbox",item[k],{},setter(k))),
          button("Duplicate",()=>{if(list.length<5){list.splice(i+1,0,{...item});renderRows();update();}}),
          button("Move up",()=>{if(i>0){[list[i-1],list[i]]=[list[i],list[i-1]];renderRows();update();}}));
      }
      row.append(button("Remove",()=>{list.splice(i,1);renderRows();update();}));
      return row;
    }));
  }
  el("add-route").disabled=state.routes.length>=8;
  el("add-voice").disabled=state.tracks.length>=5;
}

function syncListeningPreset(){
  const sound=JSON.stringify(state);
  el("curated").value=el("arrangement").value!=="ensemble"?"":sound===JSON.stringify(recital())?"classical":sound===JSON.stringify(defaults())?"original":"";
}
function render() {
  syncListeningPreset();
  for(const key of keys) el(key).value=state[key];
  fill(el("saved-presets"),Object.keys(presets).sort().map(v=>[v,v]),el("saved-presets").value);
  if(el("saved-presets").selectedIndex<0) el("saved-presets").selectedIndex=0;
  renderRows();
}

export const studioSettings=()=>state;
export function setSources(data) {
  const list=Object.keys(signalLabels).filter(k=>k==="velocity"||typeof data[0][k]==="number");
  if(list.join()!==selectedSources.join()) {selectedSources=list;renderRows();}
}
export function studioReadout(note) {
  if(!el("laboratory").open) return;
  el("route-output").textContent=(note.routes??[]).map(r=>`${signalLabels[r.source]} ${r.input.toFixed(3)} → ${destinations[r.target][0]} ${r.output.toFixed(2)}`).join(" · ");
}
export function setupStudio({onChange,getConfig,applyConfig,getExport,exportFile}) {
  changed=onChange;snapshot=getConfig;restore=applyConfig;dataForExport=getExport;
  fill(el("instrument"),instrumentEntries,state.instrument);
  fill(el("root"),["C","C♯","D","E♭","E","F","F♯","G","A♭","A","B♭","B"].map((v,i)=>[i,v]),state.root);
  fill(el("scale"),scaleEntries,state.scale);
  for(const key of keys) el(key).onchange=()=>{
    const input=el(key);
    if(numeric[key]) {const [a,b,d]=numeric[key];state[key]=number(input.value,a,b,d);input.value=state[key];}
    else state[key]=input.value;
    update();
  };
  el("add-route").onclick=()=>{state.routes.push({source:"value",target:"pitch",curve:"linear",min:110,max:880,strength:1,smooth:0,invert:false,enabled:true,quantize:false});renderRows();update();};
  el("add-voice").onclick=()=>{state.tracks.push({source:"value",instrument:"marimba",synthesis:"preset",attack:.035,release:.15,scale:"pentatonic",rhythm:"even",volume:.28,pan:.25,mute:false,solo:false});renderRows();update();};
  const status=message=>{el("studio-status").textContent=message;};
  el("save-preset").onclick=()=>{
    const name=el("preset-name").value.trim();
    if(!name) {status("Enter a preset name.");return;}
    presets[name]={studio:sanitize(state),exhibit:snapshot()};
    render();el("saved-presets").value=name;update();status(`Saved ${name}.`);
  };
  function load(config) {
    state=sanitize(config.studio);
    render();restore(config.exhibit);update();
  }
  el("load-preset").onclick=()=>{const name=el("saved-presets").value;if(presets[name]){load(presets[name]);status(`Loaded ${name}.`);}};
  el("rename-preset").onclick=()=>{
    const from=el("saved-presets").value,to=el("preset-name").value.trim();
    if(!presets[from]||!to||presets[to]) {status("Enter an unused preset name.");return;}
    presets[to]=presets[from];delete presets[from];render();el("saved-presets").value=to;update();status(`Renamed to ${to}.`);
  };
  el("duplicate-preset").onclick=()=>{
    const from=el("saved-presets").value;
    if(!presets[from]) return;
    let to=from+" copy", n=2;
    while(presets[to]) to=from+" copy "+n++;
    presets[to]=structuredClone(presets[from]);render();el("saved-presets").value=to;update();status(`Saved ${to}.`);
  };
  const travel=(from,to)=>{
    if(!from.length) return;
    to.push(structuredClone(state));state=from.pop();render();update(false);
  };
  el("undo-studio").onclick=()=>travel(undo,redo);
  el("redo-studio").onclick=()=>travel(redo,undo);
  el("undo-studio").disabled=el("redo-studio").disabled=true;
  el("arrangement").addEventListener("change",syncListeningPreset);
  el("curated").onchange=()=>{
    const id=el("curated").value;
    if(!id) return;
    if(id==="original" || id==="classical"){
      state=id==="original"?defaults():recital();
      el("arrangement").value="ensemble";
      el("timbre").value="sine";
      el("voices").value="3";
      render();update();
      return;
    }
    const choices={
      fidelity:["direct","classic","none","preset"],
      ambient:["ambient","pad","minorpent","wavetable"],
      piano:["ensemble","piano","pentatonic","additive"],
      experimental:["experimental","texture","whole","granular"]
    };
    const [arrangement,instrument,scale,synthesis]=choices[id];
    const fromRecital=JSON.stringify(state)===JSON.stringify(recital());
    state={...(fromRecital?defaults():state),instrument,scale,synthesis};
    el("arrangement").value=arrangement;
    render();update();el("curated").value=id;
  };
  el("import-preset").onchange=async event=>{
    try {
      const file=event.target.files[0];
      if(!file||file.size>250000) throw Error();
      const configuration=JSON.parse(await file.text());
      if(!configuration||!configuration.exhibit||!configuration.studio) throw Error();
      load(configuration);status("Configuration imported.");
    } catch {status("Choose a valid Music of Math configuration file.");}
    event.target.value="";
  };
  for(const b of document.querySelectorAll("[data-export]")) b.onclick=async()=>{
    b.disabled=true;
    try {
      status(`Preparing ${b.textContent}…`);
      await exportFile(b.dataset.export,{...dataForExport(),configuration:{studio:sanitize(state),exhibit:snapshot()}});
      status(`${b.textContent} exported.`);
    } catch(error){status(error.message||"Export failed.");}
    finally {b.disabled=false;}
  };
  render();
}

function interval(step,tuning) {
  const octave=Math.floor(step/12), semitone=step%12;
  return 2**octave*(tuning==="just"?just[semitone]:tuning==="pythagorean"?pythagorean[semitone]:2**(semitone/12));
}
function pitch(level,scale,studio) {
  const degrees=scales[scale][1];
  const root=130.8128*2**(studio.root/12);
  if(!degrees.length) return root*2**(level*studio.octaves);
  const index=Math.round(clamp(level,0,1)*degrees.length*studio.octaves);
  return root*interval(12*Math.floor(index/degrees.length)+degrees[index%degrees.length],studio.tuning);
}

export function configureScore(raw,arrangement,studio) {
  let data=raw.slice();
  if(studio.direction==="reverse") data.reverse();
  if(studio.direction==="pingpong") data=data.concat(data.slice(1,-1).reverse());
  const signals=data.map((p,i)=>({...p,velocity:i?Math.hypot(p.x-data[i-1].x,p.y-data[i-1].y):0}));
  const sources=new Set([...studio.routes.map(r=>r.source),...studio.tracks.map(t=>t.source)]);
  const bounds={};
  for(const source of sources) {
    if(!Number.isFinite(signals[0][source])) continue;
    const values=signals.map(p=>p[source]);
    const min=Math.min(...values),max=Math.max(...values);
    bounds[source]=[min,max-min||1];
  }
  const normalize=(p,k)=>clamp((p[k]-bounds[k][0])/bounds[k][1],0,1);
  const smoothing=new Map();
  return signals.map((p,i)=>{
    const level=p.level;
    const fidelity=arrangement==="direct";
    const acoustic={};
    let base=fidelity?(p.fidelityHz??p.hz):studio.scale!=="none"?pitch(level,studio.scale,studio):p.hz*2**(studio.root/12);
    if(arrangement==="ambient") base*=.5;
    const inspected=[];
    for(const r of studio.routes) {
      if(!r.enabled||!bounds[r.source]) continue;
      const previous=smoothing.get(r)??normalize(p,r.source);
      const s=previous*r.smooth+normalize(p,r.source)*(1-r.smooth);
      smoothing.set(r,s);
      let x=r.invert?1-s:s;
      if(r.curve==="log") x=Math.log1p(9*x)/Math.log(10);
      if(r.curve==="exp") x=x*x;
      if(r.curve==="smooth") x=x*x*(3-2*x);
      if(r.quantize) x=Math.round(x*12)/12;
      const out=r.min+(r.max-r.min)*x;
      const baseline={pitch:base,gain:1,duration:1,pan:p.pan??0,cutoff:studio.cutoff,resonance:studio.resonance,fm:.2,attack:studio.attack,reverb:studio.reverb};
      const value=(acoustic[r.target]??baseline[r.target])*(1-r.strength)+out*r.strength;
      acoustic[r.target]=value;
      inspected.push({source:r.source,target:r.target,input:p[r.source],output:value});
    }
    const previous=signals[i-1]?.value??p.value,next=signals[i+1]?.value??p.value;
    const event=studio.rhythm==="crossing"?previous*p.value<=0&&previous!==p.value:studio.rhythm==="extrema"?(p.value-previous)*(next-p.value)<0:studio.rhythm==="euclidean"?(i*5)%8<5:true;
    const probability=((Math.imul(i+17,0x9e3779b1)>>>0)/2**32)<studio.probability;
    const solo=studio.tracks.some(t=>t.solo&&!t.mute);
    const tracks=studio.tracks.filter(t=>!t.mute&&(!solo||t.solo)&&bounds[t.source]&&
      (t.rhythm==="all"||i%(t.rhythm==="even"?2:4)===0)).map(t=>({...t,hz:pitch(normalize(p,t.source),t.scale,studio)}));
    return {...p,beat:i%4,bar:Math.floor(i/4),hz:clamp(acoustic.pitch??base,24,8000),acoustic,routes:inspected,tracks,silent:!event||!probability,solo};
  });
}
