import React, {useState} from 'react';
import {labs} from './atelier-models';
import './visual-example.css';

const fmt=(v:unknown):string=>typeof v==='number'?(Number.isFinite(v)?Number(v.toFixed(3)).toLocaleString('vi-VN'):'Không xác định'):Array.isArray(v)?'['+v.map(fmt).join(', ')+']':String(v);
type Point={x:number;y:number;label?:string;color?:string};
function Visual({g}:{g:any}) {
 if (!g) return null;
 if(g.type==='groups') return <div className="inline-groups">{g.groups.map((group:any,i:number)=><div key={i}><b>{group.name}</b><div>{group.items.length?group.items.map((item:unknown,j:number)=><span key={j}>{fmt(item)}</span>):<small>Không có</small>}</div></div>)}</div>;
 if(g.type==='flow') return <div className="inline-flow">{g.nodes.map(([name,value]:[string,unknown],i:number)=><React.Fragment key={i}>{i>0&&<span>→</span>}<div><small>{name}</small><b>{fmt(value)}</b></div></React.Fragment>)}</div>;
 if(g.type==='matrix') return <div className="inline-matrix"><span/><>{g.colLabels.map((v:string,i:number)=><b key={i}>{v}</b>)}</>{g.values.map((row:unknown[],i:number)=><React.Fragment key={i}><b>{g.rowLabels[i]}</b>{row.map((v,j)=><span key={j}>{fmt(v)}</span>)}</React.Fragment>)}</div>;
 if(g.type==='bars') {const max=Math.max(1,...g.values);return <div className="inline-bars">{g.values.map((v:number,i:number)=><div key={i}><b>{fmt(v)}</b><span style={{height:`${Math.max(4,v/max*130)}px`}}/><small>{g.labels[i]}</small></div>)}</div>}
 const points:Point[]=g.points||[],curve:Point[]=g.curve||[],all=[...points,...curve];
 if(!all.length)return <p>Chưa có đồ thị phù hợp cho minh họa này.</p>;
 let minX=Math.min(...all.map(p=>p.x)),maxX=Math.max(...all.map(p=>p.x)),minY=Math.min(...all.map(p=>p.y)),maxY=Math.max(...all.map(p=>p.y));if(g.unit){minX=0;maxX=1;minY=0;maxY=1}if(minX===maxX){minX--;maxX++}if(minY===maxY){minY--;maxY++}
 const sx=(x:number)=>50+(x-minX)/(maxX-minX)*280,sy=(y:number)=>170-(y-minY)/(maxY-minY)*135;
 return <svg viewBox="0 0 380 210" role="img" aria-label={`Minh họa ${g.y||'giá trị'} theo ${g.x||'đầu vào'}`}><path d="M50 20V170H330" fill="none" stroke="#aaa"/>{[0,1,2,3,4].map(i=><g key={i}><line x1="50" y1={170-i*135/4} x2="330" y2={170-i*135/4} stroke="#d2d2d2"/><text x="42" y={174-i*135/4} textAnchor="end">{fmt(minY+(maxY-minY)*i/4)}</text><text x={50+i*70} y="188" textAnchor="middle">{fmt(minX+(maxX-minX)*i/4)}</text></g>)}{curve.length>1&&<polyline points={curve.map(p=>`${sx(p.x)},${sy(p.y)}`).join(' ')} fill="none" stroke="#8e69bc" strokeWidth="3"/>}{points.map((p,i)=><g key={i}><circle cx={sx(p.x)} cy={sy(p.y)} r="5" fill={p.color||'#719e7b'}/>{p.label&&<text x={sx(p.x)+7} y={sy(p.y)-7}>{p.label}</text>}</g>)}<text x="50" y="12">{g.y||'y'}</text><text x="330" y="205" textAnchor="end">{g.x||'x'}</text></svg>;
}
export default function TheoryVisual({index}:{index:number}) {
 const lab=labs[index];const [values,setValues]=useState<Record<string,number>>(()=>Object.fromEntries(lab.controls.map(c=>[c.key,c.value])));const result=lab.run(values);
 return <section className="theory-visual"><div className="visual-intro"><span>VÍ DỤ TRỰC QUAN</span><h2>{lab.title}</h2><p>{lab.context}</p><p>{lab.task}</p></div><div className="inline-illustration"><Visual g={result.graph}/></div>{lab.controls.length>0&&<div className="inline-controls">{lab.controls.map(c=><label key={c.key}><span>{c.label} {c.unit&&<small>({c.unit})</small>}</span><output>{fmt(values[c.key])}</output><input type="range" min={c.min} max={c.max} step={c.step} value={values[c.key]} onChange={e=>setValues({...values,[c.key]:Number(e.target.value)})}/></label>)}</div>}<p className="visual-result" aria-live="polite">{result.text}</p><details><summary>Xem bảng dữ liệu của ví dụ</summary><div className="visual-table"><table><thead><tr>{result.headers.map((h,i)=><th key={i}>{h}</th>)}</tr></thead><tbody>{result.rows.map((row,i)=><tr key={i}>{row.map((v,j)=><td key={j}>{fmt(v)}</td>)}</tr>)}</tbody></table></div></details><p className="visual-note">Dữ liệu ví dụ giả lập; có thể khác dữ kiện của bài tập.</p></section>;
}
