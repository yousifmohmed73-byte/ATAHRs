"use client";
import {useState} from "react";
import {addDoc,collection,doc,updateDoc,serverTimestamp,DocumentData} from "firebase/firestore";
import {db} from "@/lib/firebase";
import {useRows} from "@/lib/data";
const states:Record<string,string>={new:"جديد",working:"جارٍ العمل",done:"تم الحل",closed:"مغلق"};
const cover:Record<string,string>={review:"تحت المراجعة",warranty:"ضمن الضمان",paid:"خدمة مدفوعة"};
export default function Support({id,p,admin,uid}:{id?:string;p?:DocumentData;admin:boolean;uid?:string}){
const tickets=useRows("tickets",admin?undefined:uid);const [msg,setMsg]=useState("");
const list=tickets.rows.filter(t=>!id||t.data.projectId===id);
async function add(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;
try{await addDoc(collection(db,"tickets"),{...Object.fromEntries(new FormData(form)),projectId:id,projectName:p!.name,customerId:uid,status:"new",coverage:"review",createdAt:serverTimestamp()});form.reset();setMsg("تم إرسال طلب الدعم.")}catch{setMsg("لم يتم الإرسال.")}}
const change=(t:string,patch:object)=>updateDoc(doc(db,"tickets",t),{...patch,updatedAt:serverTimestamp()}).catch(()=>setMsg("لم يتم الحفظ."));
return <section className="space-y-2"><h2 className="font-bold">الصيانة والدعم</h2><p role="status">{msg||tickets.error}</p>{!list.length&&<p>لا توجد طلبات دعم.</p>}
{list.map(({id:t,data:d})=><article key={t} className="card space-y-2"><b>{d.projectName}: {d.type}</b><p className="whitespace-pre-wrap">{d.description}</p><p>{states[d.status]} | {cover[d.coverage]}</p>
{admin&&<div className="grid grid-cols-2 gap-2">{([["status",states],["coverage",cover]] as const).map(([k,o])=><select key={k} aria-label={k==="status"?"الحالة":"التغطية"} className="input [&>option]:text-navy" value={d[k]} onChange={e=>change(t,{[k]:e.target.value})}>{Object.entries(o).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>)}</div>}</article>)}
{!admin&&p?.status==="completed"&&<form onSubmit={add} className="card space-y-2"><select aria-label="نوع المشكلة" name="type" className="input [&>option]:text-navy">{["خطأ في الموقع","تعديل محتوى","بطء","ميزة جديدة","أخرى"].map(x=><option key={x}>{x}</option>)}</select><textarea name="description" className="input" placeholder="اوصف المشكلة" required maxLength={2000}/><button className="btn">إرسال طلب دعم</button></form>}</section>}
