"use client";
import {useEffect,useState} from "react";
import {addDoc,collection,onSnapshot,query,where,serverTimestamp,QueryDocumentSnapshot,DocumentData} from "firebase/firestore";
import {db} from "@/lib/firebase";
export default function Requests({uid,extra}:{uid?:string;extra?:(id:string,data:DocumentData)=>React.ReactNode}){
const [list,setList]=useState<QueryDocumentSnapshot[]>([]);const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);
useEffect(()=>{const c=collection(db,"projectRequests");
return onSnapshot(uid?query(c,where("customerId","==",uid)):c,s=>setList(s.docs),()=>setMsg("تعذر تحميل الطلبات."))},[uid]);
async function send(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;setBusy(true);
try{await addDoc(collection(db,"projectRequests"),{...Object.fromEntries(new FormData(form)),customerId:uid,status:"new",createdAt:serverTimestamp()});form.reset();setMsg("تم إرسال الطلب.")}
catch{setMsg("لم يُرسل الطلب. حاول مرة أخرى.")}setBusy(false)}
return <>{uid&&<form onSubmit={send} className="card space-y-3">
<input name="name" className="input" placeholder="اسم المشروع" required maxLength={100}/>
<select name="type" className="input [&>option]:text-navy">{["موقع تعريفي","متجر إلكتروني","موقع تعليمي","منصة إلكترونية","نظام إدارة","لوحة تحكم","موقع شخصي","مشروع مخصص"].map(t=><option key={t}>{t}</option>)}</select>
<textarea name="description" className="input" rows={4} placeholder="الوصف والصفحات والمميزات المطلوبة" required maxLength={5000}/>
<input name="budget" className="input" placeholder="الميزانية المتوقعة" maxLength={50}/>
<label className="block text-sm">موعد التسليم<input name="deadline" type="date" className="input"/></label>
<button className="btn" disabled={busy}>إرسال الطلب</button></form>}
<p role="status">{msg}</p>
<h2 className="font-bold">{uid?"طلباتي":"طلبات العملاء"} ({list.length})</h2>
{list.length===0&&<p className="text-white/60">لا توجد طلبات بعد.</p>}
{list.map(d=>{const r=d.data();return <article key={d.id} className="card"><b>{r.name}</b> <span className="text-violet">{r.type}</span><p className="mt-2 whitespace-pre-wrap text-white/70">{r.description}</p><p className="text-sm">الميزانية: {r.budget||"غير محددة"} | التسليم: {r.deadline||"غير محدد"}</p>{extra?.(d.id,r)}</article>})}</>}
