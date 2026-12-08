export class Player {
  context = null;
  position = 0;
  speed = 1;
  playing = false;
  duration = .22;
  scheduled = new Set();
  generation = 0;

  get cursor() {
    return this.playing ? this.position + Math.max(0,this.context.currentTime-this.anchor)*this.speed/this.duration : this.position;
  }

  async play() {
    const generation = ++this.generation;
    this.context ??= new AudioContext();
    await this.context.resume();
    if(generation !== this.generation) return;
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
    while(this.next<data.length) {
      const at=this.anchor+(this.next-this.position)*this.duration/this.speed;
      if(at>now+.13) break;
      const note=data[this.next++];
      if(at<now-.08) continue;
      this.note(note,Math.max(now,at),settings);
    }
  }

  note(note,at,{volume,timbre,voices}) {
    const ctx=this.context, length=this.duration/this.speed;
    const tones=[1,1.5,2].slice(0,voices);
    for(const [i,ratio] of tones.entries()) {
      const osc=ctx.createOscillator(), gain=ctx.createGain(), pan=ctx.createStereoPanner();
      if(note.harmonics && timbre==="sine") {
        const coefficients=new Float32Array(note.harmonics.at(-1)+1);
        for(const harmonic of note.harmonics) coefficients[harmonic]=1/harmonic;
        osc.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(coefficients.length), coefficients));
      } else osc.type=timbre;
      osc.frequency.value=note.hz*ratio;
      pan.pan.value=note.pan??0;
      gain.gain.setValueAtTime(0,at);
      gain.gain.linearRampToValueAtTime(volume*(i ? .055 : .15),at+.015);
      gain.gain.linearRampToValueAtTime(0,at+length*.95);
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
}
