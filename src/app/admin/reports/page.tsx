"use client";
import {useState} from "react";
import Guard from "@/components/Guard";
import {money,useRows,Row} from "@/lib/data";
function Reports(){
const pay=useRows("transactions"),exp=useRows("expenses"),projects=useRows("projects");
const [year,setYear]=useState(new Date().getFullYear());
const all=[pay,exp,projects];
if(all.some(x=>x.error))return <p>تعذر تحميل التقارير.</p>;
if(!all.every(x=>x.ready))return <p>جارٍ التحميل…</p>;
const inMonth=(rows:Row[],field:string,m:number)=>rows.filter(r=>{const d=r.data[field]?.toDate();return d&&d.getFullYear()===year&&d.getMonth()===m});
const total=(rows:Row[])=>rows.reduce((a,r)=>a+r.data.amount,0);
const data=Array.from({length:12},(_,m)=>{const i=total(inMonth(pay.rows,"date",m)),e=total(inMonth(exp.rows,"date",m));return [m+1,i,e,i-e,inMonth(projects.rows,"approvedAt",m).length]});
function download(){const csv="\uFEFFالشهر,الإيرادات,المصروفات,الصافي,المشاريع الجديدة\n"+data.map(([m,i,e,n,c])=>[m,i/100,e/100,n/100,c].join(",")).join("\n");
const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download=`ATHAR-${year}.csv`;a.click();URL.revokeObjectURL(a.href)}
return <><input aria-label="السنة" type="number" className="input" value={year} onChange={e=>setYear(Number(e.target.value))}/>
<div className="overflow-x-auto"><table className="w-full text-right"><thead><tr>{["الشهر","الإيرادات","المصروفات","الصافي","مشاريع"].map(h=><th key={h} className="p-2">{h}</th>)}</tr></thead>
<tbody>{data.map(([m,i,e,n,c])=><tr key={m} className="border-t border-white/10"><td className="p-2">{m}</td><td>{money(i)}</td><td>{money(e)}</td><td>{money(n)}</td><td>{c}</td></tr>)}</tbody></table></div>
<div className="flex gap-3 print:hidden"><button className="btn" onClick={download}>تنزيل لـ Excel</button><button className="btn" onClick={()=>window.print()}>طباعة</button></div></>}
export default function P(){return <Guard role="admin" title="التقارير">{()=><Reports/>}</Guard>}
