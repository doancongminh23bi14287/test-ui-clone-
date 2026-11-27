export type Control = {key:string; label:string; min:number; max:number; step:number; value:number; unit:string};
export type VisualResult = {headers:string[]; rows:unknown[][]; stats:[string,unknown][]; text:string; graph:any};
export type Lab = {code:string; title:string; context:string; task:string; learn:string; controls:Control[]; run:(params:Record<string,number>)=>VisualResult};
export const labs: Lab[];
