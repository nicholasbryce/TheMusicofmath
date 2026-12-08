import {Player} from "./audio.js";

function download(name,blob) {
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
const text=(value,type)=>new Blob([value],{type});
const blobOf=canvas=>new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error("Image export failed.")),"image/png"));
function wave(buffer) {
  const channels=buffer.numberOfChannels, size=buffer.length*channels*2;
  const output=new ArrayBuffer(44+size), view=new DataView(output);
  const literal=(offset,word)=>[...word].forEach((ch,i)=>view.setUint8(offset+i,ch.charCodeAt(0)));
  literal(0,"RIFF");view.setUint32(4,size+36,true);literal(8,"WAVE");literal(12,"fmt ");
  view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,channels,true);
  view.setUint32(24,buffer.sampleRate,true);view.setUint32(28,buffer.sampleRate*channels*2,true);
  view.setUint16(32,channels*2,true);view.setUint16(34,16,true);literal(36,"data");view.setUint32(40,size,true);
  const tracks=Array.from({length:channels},(_,i)=>buffer.getChannelData(i));
  let offset=44;
  for(let i=0;i<buffer.length;i++) for(const track of tracks) {
    view.setInt16(offset,Math.round(Math.max(-1,Math.min(1,track[i]))*32767),true);offset+=2;
  }
  return new Blob([output],{type:"audio/wav"});
}
function variable(value) {
  const bytes=[value&127];while((value>>=7)) bytes.unshift((value&127)|128);
  return bytes;
}
function midi(player,data,settings) {
  const notes=[];
  player.voice=({at,hz,length,peak,type})=>{
    if(type==="noise"||peak<=0) return;
    const pitch=Math.max(0,Math.min(127,Math.round(69+12*Math.log2(hz/440))));
    notes.push([Math.round(at*960),0x90,pitch,Math.max(1,Math.min(110,Math.round(peak*350)))],
      [Math.round((at+length)*960),0x80,pitch,0]);
  };
  data.forEach((p,i)=>player.note(p,i*player.duration/player.speed,settings));
  notes.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const bytes=[];
  let previous=0;
  for(const [at,...event] of notes) {bytes.push(...variable(at-previous),...event);previous=at;}
  bytes.push(0,255,47,0);
  const length=bytes.length;
  return new Blob([Uint8Array.from([77,84,104,100,0,0,0,6,0,0,0,1,1,224,77,84,114,107,length>>>24,length>>>16&255,length>>>8&255,length&255]),Uint8Array.from(bytes)],{type:"audio/midi"});
}
export async function exportComposition(format,{data,configuration,canvas,name,settings,duration,speed}) {
  const file=name.toLowerCase().replace(/[^a-z0-9]+/g,"-");
  if(format==="json") return download(file+".json",text(JSON.stringify(configuration,null,2),"application/json"));
  if(format==="png") return download(file+".png",await blobOf(canvas));
  if(format==="csv") {
    const signals=Object.keys(data[0]).filter(k=>typeof data[0][k]==="number");
    return download(file+".csv",text(["sample,"+signals.join(","),...data.map((p,i)=>[i+1,...signals.map(k=>p[k]??"")].join(","))].join("\n"),"text/csv"));
  }
  const player=new Player();
  player.duration=duration;player.speed=speed;
  if(format==="midi") return download(file+".mid",midi(player,data,settings));
  const length=data.length*duration/speed+2;
  if(length>300) throw Error("WAV export supports up to 5 minutes per pass. Shorten the score or increase playback speed.");
  const rate=44100;
  player.context=new OfflineAudioContext(2,Math.ceil(length*rate),rate);
  player.offline=true;
  data.forEach((p,i)=>player.note(p,i*duration/speed,settings));
  download(file+".wav",wave(await player.context.startRendering()));
}
