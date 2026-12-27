"use client";
import {useState} from "react";
import {doc,updateDoc,serverTimestamp,DocumentData} from "firebase/firestore";
import {db} from "@/lib/firebase";
export default function Phases({id,p,admin}:{id:string;p:DocumentData;admin:boolean}){
const list:DocumentData[]=p.phases??[];const [msg,setMsg]=useState("");
async function save(phases:DocumentData[]){const progress=phases.length?Math.round(phases.reduce((a,x)=>a+x.progress,0)/phases.length):p.progress;
try{await updateDoc(doc(db,"projects",id),{phases,progress,updatedAt:serverTimestamp()});setMsg("تم الحفظ.");return true}catch{setMsg("لم يتم الحفظ.");return false}}
async function add(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;const f=Object.fromEntries(new FormData(form)) as Record<string,string>;
if(f.start>f.end)return setMsg("البداية بعد النهاية.");if(await save([...list,{...f,progress:0}]))form.reset()}
return <section className="card space-y-3"><h2 className="font-bold">مراحل التنفيذ</h2>{!list.length&&<p>لم تُحدد المراحل بعد.</p>}
{list.map((x,i)=><div key={i+x.name+x.progress} className="space-y-1"><p>{x.name} | {x.assignee} | {x.start} إلى {x.end} | {x.progress}%</p><progress className="w-full" max={100} value={x.progress}/>
{admin&&<input aria-label="نسبة المرحلة" type="number" min={0} max={100} className="input" defaultValue={x.progress} onBlur={e=>{const n=Math.min(100,Math.max(0,Math.round(Number(e.target.value))));if(n!==x.progress)save(list.map((y,j)=>j===i?{...y,progress:n}:y))}}/>}</div>)}
{admin&&<form onSubmit={add} className="space-y-2"><input name="name" className="input" placeholder="اسم المرحلة" required/><input name="assignee" className="input" placeholder="المسؤول" required/><label className="block text-sm">البداية<input name="start" type="date" className="input" required/></label><label className="block text-sm">النهاية المتوقعة<input name="end" type="date" className="input" required/></label><button className="btn">إضافة مرحلة</button></form>}<p role="status">{msg}</p></section>}
