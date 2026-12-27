"use client";
import {useEffect,useState} from "react";
import {useRows,Row} from "@/lib/data";
export default function Overview({uid}:{uid?:string}){
const req=useRows("projectRequests",uid),quotes=useRows("quotes",uid),projects=useRows("projects",uid),pay=useRows("transactions",uid),msgs=useRows("messages",uid);
const all=[req,quotes,projects,pay,msgs];
const [seen,setSeen]=useState<number|null>(null);const key="athar-seen-"+(uid??"admin");
useEffect(()=>{try{setSeen(Number(localStorage.getItem(key))||0)}catch{setSeen(0)}},[key]);
function markSeen(){const now=Date.now();setSeen(now);try{localStorage.setItem(key,String(now))}catch{}}
if(all.some(x=>x.error))return <p>تعذر تحميل الملخص.</p>;
if(!all.every(x=>x.ready))return <p>جارٍ التحميل…</p>;
const count=(s:string)=>projects.rows.filter(p=>p.data.status===s).length;
const stats:[string,number][]=[["الطلبات",req.rows.length],["المشاريع",projects.rows.length],["قيد التنفيذ",count("in_progress")],["المكتملة",count("completed")],["المتوقفة",count("paused")]];
if(!uid)stats.push(["عملاء لديهم طلبات",new Set(req.rows.map(r=>r.data.customerId)).size]);
const events=(rows:Row[],field:string,text:(d:Row["data"])=>string)=>rows.filter(r=>r.data[field]).map(r=>({key:field+r.id,time:r.data[field].toDate() as Date,text:text(r.data)}));
const latest=[...events(req.rows,"createdAt",d=>"طلب مشروع: "+d.name),
...events(quotes.rows,"createdAt",d=>"عرض سعر: "+d.projectName),
...events(quotes.rows,"respondedAt",d=>(d.status==="accepted"?"قبول عرض: ":"رفض عرض: ")+d.projectName),
...events(projects.rows,"updatedAt",d=>"تحديث مشروع: "+d.name),
...events(pay.rows,"createdAt",()=>"تسجيل دفعة"),
...events(msgs.rows,"createdAt",d=>"رسالة: "+d.text.slice(0,60))].sort((a,b)=>b.time.getTime()-a.time.getTime()).slice(0,8);
return <><div className="grid grid-cols-2 gap-3 md:grid-cols-3">{stats.map(([l,v])=><div key={l} className="card"><p className="text-sm text-white/60">{l}</p><b className="text-2xl">{v}</b></div>)}</div>
<section className="card space-y-2"><h2 className="font-bold">آخر التحديثات</h2>{seen!==null&&latest.some(e=>e.time.getTime()>seen)&&<button className="text-violet" onClick={markSeen}>تعليم الكل كمقروء</button>}{!latest.length&&<p>لا يوجد جديد.</p>}
{latest.map(e=><p key={e.key} className="text-sm">{seen!==null&&e.time.getTime()>seen&&<b className="text-violet">جديد: </b>}{e.text} <span className="text-white/50">{e.time.toLocaleDateString("ar-EG")}</span></p>)}</section></>}
