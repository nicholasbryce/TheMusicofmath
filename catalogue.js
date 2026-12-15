import {works as originalWorks} from "./mathematics.js";
import {expansion} from "./expansion.js";
const pureModes=new Set(["coffee","zeros","petals","fractal","threads","fourier","circle","lissajous"]);
export const allWorks=[...originalWorks.map(work=>({...work,collection:pureModes.has(work.mode)?"pure":"physics"})),...expansion];

export function exhibitAccent(work){
  return ({zeros:"#1b1916",petals:"#933950",lorenz:"#c63820",fourier:"#243836"})[work.mode]??work.color;
}
