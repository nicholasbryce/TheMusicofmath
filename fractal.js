import {escape,defaultSamples} from "./mathematics.js";

const bounds={left:-2.52,right:1.12,bottom:-1.38,top:1.38};

export function fractalPlane(width,height) {
  const {left,right,bottom,top}=bounds;
  const scale=Math.max(1,Math.min((width-24)/(right-left),(height-24)/(top-bottom)));
  const centerX=(left+right)/2, centerY=(bottom+top)/2;
  return {
    ...bounds, scale,
    pixel:(x,y)=>[width/2+(x-centerX)*scale,height/2-(y-centerY)*scale],
    point:(x,y)=>[
      Math.max(left,Math.min(right,centerX+(x-width/2)/scale)),
      Math.max(bottom,Math.min(top,centerY-(y-height/2)/scale))
    ]
  };
}

export const routes={
  boundary:[[-1.91,.11],[-1.36,.34],[-.90,.40],[-.68,.28],[-.61,.60],[-.34,.68],[-.16,.77],[.13,.62],[.36,.44],[.32,.1],[.25,0],[.40,-.23]],
  interior:[[-1.86,0],[-1.23,0],[-.70,0],[-.21,0],[.18,0]],
  orbit:Array.from({length:50},(_,i)=>{
    const t=i*2*Math.PI/49;
    return [-.73+1.37*Math.cos(t),.87*Math.sin(t)];
  })
};

export function fractalTrack(path,limit,mapping,length=defaultSamples) {
  const lengths=[0];
  for(let i=1;i<path.length;i++) lengths.push(lengths[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
  const end=lengths.at(-1);
  return Array.from({length},(_,i)=>{
    const traversed=i/(defaultSamples-1)%2;
    const distance=end*(1-Math.abs(1-traversed));
    let lo=1, hi=path.length-1;
    while(lo<hi) {
      const mid=Math.floor((lo+hi)/2);
      if(lengths[mid]<distance) lo=mid+1;
      else hi=mid;
    }
    const segment=lo;
    const a=path[segment-1], b=path[segment];
    const fraction=(distance-lengths[segment-1])/(lengths[segment]-lengths[segment-1]||1);
    const x=a[0]+(b[0]-a[0])*fraction, y=a[1]+(b[1]-a[1])*fraction;
    const orbit=escape(x,y,limit,false,true);
    const escaped=orbit.iterations<limit;
    const value=mapping==="radius"?Math.min(4,orbit.radius):mapping==="height"?y:orbit.iterations;
    const level=mapping==="radius"?value/4:mapping==="height"?(value-bounds.bottom)/(bounds.top-bounds.bottom):Math.log1p(value)/Math.log1p(limit);
    const hz=98*2**(2*level);
    const detail=mapping==="radius"?`Final radius ${orbit.radius.toFixed(2)}`:mapping==="height"?`Imaginary coordinate ${y.toFixed(3)}`:escaped?`Escaped at ${orbit.iterations}`:`No escape by ${limit}`;
    return {x,y,value,level,hz,pan:Math.max(-.85,Math.min(.85,x/2)),label:`c = ${x.toFixed(3)} ${y<0?"−":"+"} ${Math.abs(y).toFixed(3)}i · ${detail}`};
  });
}
