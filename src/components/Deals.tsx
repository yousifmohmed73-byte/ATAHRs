"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {collection,doc,getDoc,onSnapshot,query,where,setDoc,updateDoc,writeBatch,serverTimestamp,Timestamp,DocumentData} from "firebase/firestore";
import {auth,db} from "@/lib/firebase";
type Row={id:string;data:DocumentData};
const money=(p:number)=>(p/100).toLocaleString("ar-EG")+" ج.م";
const quoteLabel:Record<string,string>={sent:"بانتظار الرد",accepted:"مقبول",rejected:"مرفوض"};
const states:Record<string,string>={in_progress:"قيد التنفيذ",client_review:"بانتظار مراجعة العميل",completed:"مكتمل وتم التسليم",paused:"متوقف",cancelled:"ملغي"};
function useRows(name:string,uid:string|undefined,fail:(m:string)=>void){
const [rows,setRows]=useState<Row[]>([]);
useEffect(()=>{const c=collection(db,name);
return onSnapshot(uid?query(c,where("customerId","==",uid)):c,s=>setRows(s.docs.map(d=>({id:d.id,data:d.data()}))),()=>fail("تعذر تحميل البيانات."))},[name,uid,fail]);
return rows}

export function QuoteForm({id,request}:{id:string;request:DocumentData}){
const [msg,setMsg]=useState("");
async function send(e:React.FormEvent<HTMLFormElement>){e.preventDefault();
const f=Object.fromEntries(new FormData(e.currentTarget)) as Record<string,string>;
try{const customer=(await getDoc(doc(db,"users",request.customerId))).data();
await setDoc(doc(db,"quotes",id),{number:"Q-"+id.slice(0,6).toUpperCase(),customerId:request.customerId,customerName:customer?.name||"",projectName:request.name,
description:f.description,price:Math.round(Number(f.price)*100),durationDays:Number(f.days),terms:f.terms,
validUntil:Timestamp.fromDate(new Date(f.valid+"T23:59:59")),status:"sent",createdBy:auth.currentUser!.uid,createdAt:serverTimestamp()});
setMsg("تم إرسال العرض.")}catch{setMsg("لم يُرسل العرض. العرض المقبول لا يمكن تعديله.")}}
return <details className="mt-3"><summary className="cursor-pointer text-violet">إرسال أو تعديل عرض سعر</summary>
<form onSubmit={send} className="mt-3 space-y-2">
<textarea name="description" className="input" placeholder="وصف العمل وتفاصيل الخدمات" required/>
<input name="price" type="number" min="1" step="0.01" className="input" placeholder="السعر النهائي (ج.م)" required/>
<input name="days" type="number" min="1" step="1" className="input" placeholder="مدة التنفيذ بالأيام" required/>
<textarea name="terms" className="input" placeholder="شروط الدفع" required/>
<label className="block text-sm">صالح حتى<input name="valid" type="date" className="input" required/></label>
<button className="btn">إرسال العرض</button><p role="status">{msg}</p></form></details>}

export default function Deals({uid}:{uid?:string}){
const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);
const [search,setSearch]=useState("");const [filter,setFilter]=useState("");const [board,setBoard]=useState(false);
const quotes=useRows("quotes",uid,setMsg);const projects=useRows("projects",uid,setMsg);
async function respond({id,data}:Row,accept:boolean){
if(!confirm(accept?`قبول العرض بمبلغ ${money(data.price)}؟`:"رفض العرض؟"))return;setBusy(true);
try{const b=writeBatch(db);
b.update(doc(db,"quotes",id),{status:accept?"accepted":"rejected",respondedAt:serverTimestamp()});
if(accept)b.set(doc(db,"projects",id),{customerId:data.customerId,customerName:data.customerName,name:data.projectName,price:data.price,status:"in_progress",progress:0,approvedAt:serverTimestamp()});
await b.commit();setMsg("تم تسجيل ردك.")}catch{setMsg("تعذر تسجيل الرد. ربما انتهت صلاحية العرض أو تم تعديله.")}setBusy(false)}
async function change(id:string,patch:object){
try{await updateDoc(doc(db,"projects",id),{...patch,updatedAt:serverTimestamp()});setMsg("تم الحفظ.")}catch{setMsg("لم يتم الحفظ.")}}
const shown=projects.filter(x=>(!filter||x.data.status===filter)&&(x.data.name+" "+x.data.customerName).toLowerCase().includes(search.trim().toLowerCase()));
const card=({id,data:d}:Row)=><article key={id} className="card space-y-2"><b>{d.name}</b><p>{d.customerName} | {money(d.price)}</p>
<p className="flex gap-4 text-violet"><Link href={`/project/${id}`}>التفاصيل</Link><Link href={`/invoice/${id}`}>الفاتورة</Link><Link href={`/chat/${id}`}>المحادثة</Link></p>
{uid&&d.status==="client_review"&&<p><Link className="btn" href={`/project/${id}`}>راجع الموقع وأكد الاستلام</Link></p>}
<progress className="w-full" max={100} value={d.progress}/><p>{states[d.status]} ({d.progress}%)</p>
{!uid&&<div className="grid gap-2 md:grid-cols-2">
<select aria-label="حالة المشروع" className="input [&>option]:text-navy" value={d.status} onChange={e=>change(id,{status:e.target.value})}>{Object.entries(states).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
<input aria-label="نسبة الإنجاز" key={d.progress} type="number" min={0} max={100} className="input" defaultValue={d.progress} onBlur={e=>{const n=Math.min(100,Math.max(0,Math.round(Number(e.target.value))));if(n!==d.progress)change(id,{progress:n})}}/></div>}</article>;
return <><p role="status">{msg}</p>
<h2 className="font-bold">عروض الأسعار</h2>
{!quotes.length&&<p className="text-white/60">لا توجد عروض بعد.</p>}
{quotes.map(q=>{const d=q.data;const expired=d.validUntil.toDate()<new Date();return <article key={q.id} className="card space-y-1">
<b>{d.projectName} ({d.number})</b><p>{d.customerName}</p><p className="whitespace-pre-wrap text-white/70">{d.description}</p>
<p>{money(d.price)} | المدة: {d.durationDays} يوم</p><p>الدفع: {d.terms}</p>
<p className="text-violet">{d.status==="sent"&&expired?"منتهي الصلاحية":quoteLabel[d.status]} | صالح حتى {d.validUntil.toDate().toLocaleDateString("ar-EG")}</p>
{uid&&d.status==="sent"&&!expired&&<div className="flex gap-2"><button className="btn" disabled={busy} onClick={()=>respond(q,true)}>قبول</button><button disabled={busy} onClick={()=>respond(q,false)}>رفض</button></div>}</article>})}
<h2 className="font-bold">المشاريع</h2>
{!projects.length&&<p className="text-white/60">لا توجد مشاريع بعد.</p>}
{!uid&&projects.length>0&&<div className="space-y-2"><input aria-label="بحث" className="input" placeholder="ابحث باسم المشروع أو العميل" value={search} onChange={e=>setSearch(e.target.value)}/>
<select aria-label="فلترة حسب الحالة" className="input [&>option]:text-navy" value={filter} onChange={e=>setFilter(e.target.value)}><option value="">كل الحالات</option>{Object.entries(states).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
<button className="text-violet" onClick={()=>setBoard(!board)}>{board?"عرض كقائمة":"عرض Kanban"}</button></div>}
{projects.length>0&&!shown.length&&<p>لا توجد نتائج.</p>}
{board?<div className="flex gap-3 overflow-x-auto">{Object.entries(states).map(([k,v])=>{const col=shown.filter(x=>x.data.status===k);return <section key={k} className="w-64 shrink-0 space-y-2"><h3 className="font-bold">{v} ({col.length})</h3>{col.map(card)}</section>})}</div>:shown.map(card)}</>}
