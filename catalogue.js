import {works as originalWorks} from "./mathematics.js";
import {expansion} from "./expansion.js";
const pureModes=new Set(["coffee","zeros","petals","fractal","threads","fourier","circle","lissajous"]);
export const allWorks=[...originalWorks.map(work=>({...work,collection:pureModes.has(work.mode)?"pure":"physics"})),...expansion];
