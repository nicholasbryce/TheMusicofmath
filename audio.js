import {instruments} from "./studio.js";

export class Player {
  context = null;
  position = 0;
  speed = 1;
  playing = false;
  loop = false;
  length = 0;
  duration = .22;
  scheduled = new Set();
  generation = 0;

  get cursor() {
    if(!this.playing) return this.position;
    const elapsed = this.position + Math.max(0,this.context.currentTime-this.anchor)*this.speed/this.duration;
    return this.loop ? elapsed%this.length : elapsed;
  }

  async play(length) {
    const generation = ++this.generation;
    this.context ??= new AudioContext();
    await this.context.resume();
    if(generation !== this.generation) return;
    this.length=length;
    this.anchor=this.context.currentTime+.04;
    this.next=Math.ceil(this.position);
    this.playing=true;
  }

  stop(position=this.cursor) {
    this.generation++;
    this.position=position;
    this.playing=false;
    for(const voice of this.scheduled) {
      voice.gain.gain.cancelScheduledValues(this.context.currentTime);
      voice.gain.gain.setTargetAtTime(0,this.context.currentTime,.005);
      voice.osc.stop(this.context.currentTime+.025);
      voice.mod?.stop(this.context.currentTime+.025);
    }
    this.scheduled.clear();
  }

  schedule(data, settings) {
    if(!this.playing) return;
    const now=this.context.currentTime;
    this.next=Math.max(this.next,Math.ceil(this.position+(now-this.anchor-.08)*this.speed/this.duration));
    while(this.loop||this.next<data.length) {
      const at=this.anchor+(this.next-this.position)*this.duration/this.speed;
      if(at>now+.13) break;
      const note=data[this.next++%data.length];
      if(at<now-.08) continue;
      this.note(note,Math.max(now,at),settings);
    }
  }

  note(note,at,{volume,timbre,voices,arrangement,studio}) {
    if(note.silent) return;
    if(studio) {
      if(!this.offline&&this.scheduled.size>=104) return;
      const unit=this.duration/this.speed;
      if(note.beat%2) at+=unit*studio.swing;
      const cfg=note.acoustic??{};
      const shape={
        filter:studio.filter,cutoff:cfg.cutoff??studio.cutoff,resonance:cfg.resonance??studio.resonance,
        delay:studio.delay,reverb:cfg.reverb??studio.reverb,fm:cfg.fm
      };
      if(!note.solo&&(studio.instrument!=="classic"||studio.synthesis!=="preset"||arrangement==="ambient"||arrangement==="experimental"||Object.keys(cfg).length)) {
        const name=studio.instrument==="classic"&&arrangement==="ambient"?"pad":studio.instrument==="classic"&&arrangement==="experimental"?"texture":studio.instrument;
        this.instrument(name,studio.synthesis,{
          ...shape,hz:note.hz,at,pan:cfg.pan??note.pan??0,peak:volume*.19*(cfg.gain??1),
          length:unit*(cfg.duration??1)*(arrangement==="ambient"?2.8:1),attack:cfg.attack??studio.attack,release:studio.release
        },timbre);
      } else if(!note.solo) {
        this.traditional(note,at,{volume,timbre,voices,arrangement},shape);
      }
      for(const track of note.tracks??[]) this.instrument(track.instrument,track.synthesis,{
        ...shape,hz:track.hz,at,pan:track.pan,peak:volume*track.volume*.18,length:unit,attack:track.attack,release:track.release
      });
      if(!note.solo&&note.comparisonHz) this.voice({
        at,hz:note.comparisonHz,length:unit*.9,peak:volume*.13,type:"triangle",pan:.57
      });
      if(!note.solo&&typeof note.rotation==="number") {
        if(note.cross) this.voice({at,hz:246.94,length:unit*.9,peak:volume*.12,type:"sine",pan:-.65});
        if(note.referenceCross) this.voice({at,hz:328.0,length:unit*.9,peak:volume*.11,type:"triangle",pan:.65});
      }
      if(!note.solo&&note.crossings?.length) this.voice({
        at,hz:120+note.crossings.reduce((a,b)=>a+b,0)*15/note.crossings.length,
        length:unit*1.4,peak:volume*.11,type:"triangle",pan:note.x
      });
      return;
    }
    this.traditional(note,at,{volume,timbre,voices,arrangement});
  }

  instrument(name,method,settings,timbre) {
    const [,preferred,type,attack,release,partials]=instruments[name];
    const synthesis=method==="preset"?preferred:method;
    const params={...settings,type:name==="classic"&&timbre?timbre:type,attack:settings.attack??attack,release:settings.release??release};
    if(synthesis==="additive") {
      this.voice({...params,harmonics:partials??[1,2,4,7]});
    } else if(synthesis==="fm"||synthesis==="am") {
      this.voice({...params,modulation:synthesis,modRatio:name==="bells"?2.76:name==="electric"?2:1.5});
    } else if(synthesis==="granular") {
      for(let i=0;i<4;i++) this.voice({...params,at:params.at+i*params.length/5,length:params.length*.27,release:.04,hz:params.hz*(1+i*.009),peak:params.peak*.54});
    } else if(synthesis==="wavetable") {
      this.voice({...params,harmonics:[1,2,3,5,8]});
    } else this.voice(params);
  }

  traditional(note,at,{volume,timbre,voices,arrangement},shape={}) {
    const length=this.duration/this.speed;
    const ensemble=arrangement==="ensemble";
    const dark=note.harmonics===undefined && note.progress!==undefined;
    const phrase=[0,5,9,7][Math.floor(note.bar/2)%4];
    this.voice({
      ...shape,at,hz:note.hz,length:length*(ensemble&&note.beat===3?1.35:.9),
      peak:volume*(ensemble?[.18,.087,.135,.065][note.beat]:.15),
      type:timbre,pan:note.pan??0,harmonics:note.harmonics
    });
    if(!ensemble) {
      for(const ratio of [1.5,2].slice(0,voices-1)) {
        this.voice({at,hz:note.hz*ratio,length:length*.95,peak:volume*.055,type:timbre});
      }
      return;
    }
    if(voices>1 && note.beat%2===0) {
      const bass=65.406*2**(phrase/12);
      this.voice({at,hz:bass,length:length*1.85,peak:volume*(.12+.032*note.level),type:"triangle",attack:.035});
    }
    if(voices>2 && note.beat===0) {
      for(const [i,offset] of [0,dark?3:4,7].entries()) {
        this.voice({at,hz:130.81*2**((phrase+offset)/12),length:length*3.85,
          peak:volume*.044,type:"sine",attack:.09,pan:(i-1)*.5});
      }
    }
    if(voices>1 && (note.beat===0 || note.beat===2)) {
      this.voice({at,hz:note.beat===0?96:630,endHz:note.beat===0?42:260,
        length:length*.56,peak:volume*(note.beat===0?.13:.039),type:"sine",attack:.006,pan:note.beat===2?.4:0});
    }
  }

  bus() {
    if(this.master) return this.master;
    const ctx=this.context;
    const master=ctx.createDynamicsCompressor();
    master.threshold.value=-15;
    master.knee.value=3;
    master.ratio.value=15;
    this.analyser=ctx.createAnalyser();
    this.analyser.fftSize=512;
    master.connect(this.analyser).connect(ctx.destination);
    this.master=master;
    return master;
  }

  voice({at,hz,endHz,length,peak,type,pan:balance=0,harmonics,attack=.015,release=0,filter="lowpass",cutoff=8000,resonance=.8,delay=0,reverb=0,modulation,modRatio=1.5,fm=.35}) {
    const ctx=this.context;
    const noise=type==="noise";
    const osc=noise?ctx.createBufferSource():ctx.createOscillator(), gain=ctx.createGain(), pan=ctx.createStereoPanner();
    const tone=ctx.createBiquadFilter();
    const nodes=[gain,pan,tone];
    tone.type=filter;tone.frequency.value=cutoff;tone.Q.value=resonance;
    if(noise) {
      if(!this.noise) {
        const buffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
        const values=buffer.getChannelData(0);
        let state=721;
        for(let i=0;i<values.length;i++) {
          state=(Math.imul(state,1664525)+1013904223)>>>0;values[i]=state/2147483648-1;
        }
        this.noise=buffer;
      }
      osc.buffer=this.noise;osc.loop=true;
    }
    let mod;
    if(!noise) {
    if(harmonics||type==="pulse") {
      harmonics=harmonics??[1,3,5,7,9,11];
      const coefficients=new Float32Array(harmonics.at(-1)+1);
      for(const harmonic of harmonics) coefficients[harmonic]=1/harmonic;
      osc.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(coefficients.length),coefficients));
    } else osc.type=type;
    osc.frequency.setValueAtTime(hz,at);
    if(endHz) osc.frequency.exponentialRampToValueAtTime(endHz,at+length*.85);
    if(modulation) {
      mod=ctx.createOscillator();
      const amount=ctx.createGain();
      nodes.push(amount);
      mod.frequency.value=modulation==="fm"?hz*modRatio:Math.min(22,hz*.08);
      amount.gain.value=modulation==="fm"?hz*fm:peak*.25;
      mod.connect(amount).connect(modulation==="fm"?osc.frequency:gain.gain);
    }
    }
    pan.pan.value=balance;
    gain.gain.setValueAtTime(0,at);
    const attackEnd=at+Math.min(attack,length*.4);
    gain.gain.linearRampToValueAtTime(peak,attackEnd);
    gain.gain.linearRampToValueAtTime(peak*.36,at+length*.62);
    gain.gain.linearRampToValueAtTime(0,at+length+release);
    const master=this.bus();
    osc.connect(gain).connect(tone).connect(pan).connect(master);
    // Bounded feed-forward taps keep feedback and accumulated gain under control.
    const echoes=[];
    for(const [seconds,wet] of [[.24,delay],[.065,reverb*.50],[.121,reverb*.28],[.186,reverb*.19]]) {
      if(wet<=0) continue;
      const tap=ctx.createDelay(.5), wetGain=ctx.createGain();
      tap.delayTime.value=seconds;wetGain.gain.value=wet;
      pan.connect(tap).connect(wetGain).connect(master);
      echoes.push(tap,wetGain);
    }
    const voice={osc,gain,mod};
    this.scheduled.add(voice);
    osc.onended=()=>{
      this.scheduled.delete(voice);
      osc.disconnect();
      if(mod) mod.disconnect();
      if(this.offline) return;
      if(!echoes.length) nodes.forEach(node=>node.disconnect());
      else setTimeout(()=>nodes.concat(echoes).forEach(node=>node.disconnect()),260);
    };
    osc.start(at);
    osc.stop(at+length+release);
    if(mod) {mod.start(at);mod.stop(at+length+release);}
  }
}
