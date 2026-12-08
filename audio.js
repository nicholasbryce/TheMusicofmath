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
    }
    this.scheduled.clear();
  }

  schedule(data, settings) {
    if(!this.playing) return;
    const now=this.context.currentTime;
    while(this.loop||this.next<data.length) {
      const at=this.anchor+(this.next-this.position)*this.duration/this.speed;
      if(at>now+.13) break;
      const note=data[this.next++%data.length];
      if(at<now-.08) continue;
      this.note(note,Math.max(now,at),settings);
    }
  }

  note(note,at,{volume,timbre,voices,arrangement}) {
    const length=this.duration/this.speed;
    const ensemble=arrangement==="ensemble";
    const dark=note.harmonics===undefined && note.progress!==undefined;
    const phrase=[0,5,9,7][Math.floor(note.bar/2)%4];
    this.voice({
      at,hz:note.hz,length:length*(ensemble&&note.beat===3?1.35:.9),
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

  voice({at,hz,endHz,length,peak,type,pan:balance=0,harmonics,attack=.015}) {
    const ctx=this.context;
    const osc=ctx.createOscillator(), gain=ctx.createGain(), pan=ctx.createStereoPanner();
    if(harmonics && type==="sine") {
      const coefficients=new Float32Array(harmonics.at(-1)+1);
      for(const harmonic of harmonics) coefficients[harmonic]=1/harmonic;
      osc.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(coefficients.length),coefficients));
    } else osc.type=type;
    osc.frequency.setValueAtTime(hz,at);
    if(endHz) osc.frequency.exponentialRampToValueAtTime(endHz,at+length*.85);
    pan.pan.value=balance;
    gain.gain.setValueAtTime(0,at);
    const attackEnd=at+Math.min(attack,length*.4);
    gain.gain.linearRampToValueAtTime(peak,attackEnd);
    gain.gain.linearRampToValueAtTime(peak*.36,at+length*.62);
    gain.gain.linearRampToValueAtTime(0,at+length);
    osc.connect(gain).connect(pan).connect(ctx.destination);
    const voice={osc,gain};
    this.scheduled.add(voice);
    osc.onended=()=>{
      this.scheduled.delete(voice);
      osc.disconnect();
      gain.disconnect();
      pan.disconnect();
    };
    osc.start(at);
    osc.stop(at+length);
  }
}
