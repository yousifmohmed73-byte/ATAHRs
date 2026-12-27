"use client";
import {useEffect,useState} from "react";
import {useParams} from "next/navigation";
import {collection,onSnapshot,query,where,DocumentData} from "firebase/firestore";
import {db} from "@/lib/firebase";
import {money} from "@/lib/data";
import {useProject} from "@/lib/project";
export default function Invoice(){
const {id}=useParams<{id:string}>();const {project:p,error}=useProject(id);
const [pays,setPays]=useState<DocumentData[]|null>(null);const [failed,setFailed]=useState(false);const [receipt,setReceipt]=useState("");
useEffect(()=>{if(!p)return;return onSnapshot(query(collection(db,"transactions"),where("customerId","==",p.customerId),where("projectId","==",id)),s=>setPays(s.docs.map(d=>({...d.data(),key:d.id}))),()=>setFailed(true))},[p,id]);
if(error||failed)return <p className="p-8">{error||"تعذر تحميل الدفعات."}</p>;
if(!p||!pays)return <p className="p-8">جارٍ التحميل…</p>;
const paid=pays.reduce((a,x)=>a+x.amount,0);
const one=pays.find(x=>x.key===receipt);
if(one)return <main className="mx-auto max-w-2xl space-y-4 p-6"><h1 className="text-3xl font-bold" dir="ltr">ATHAR</h1><h2 className="text-xl">إيصال استلام رقم R-{one.key.slice(0,6).toUpperCase()}</h2>
<p>استلمنا من: {p.customerName}</p><p>المبلغ: {money(one.amount)}</p><p>عن مشروع: {p.name}</p><p>التاريخ: {one.date.toDate().toLocaleDateString("ar-EG")}</p><p>طريقة الدفع: {one.method}</p>{one.reference&&<p>رقم العملية: {one.reference}</p>}
<div className="flex gap-4 print:hidden"><button className="btn" onClick={()=>window.print()}>طباعة أو حفظ PDF</button><button onClick={()=>setReceipt("")}>رجوع للفاتورة</button></div></main>;
return <main className="mx-auto max-w-2xl space-y-4 p-6">
<h1 className="text-3xl font-bold" dir="ltr">ATHAR</h1><p>فاتورة رقم INV-{id.slice(0,6).toUpperCase()}</p>
<p>العميل: {p.customerName}</p><p>المشروع: {p.name}</p><p>تاريخ الإصدار: {p.approvedAt.toDate().toLocaleDateString("ar-EG")}</p>
<p>قيمة الفاتورة: {money(p.price)}</p>
<h2 className="font-bold">الدفعات</h2>{!pays.length&&<p>لا توجد دفعات.</p>}
{pays.map(x=><p key={x.key}>{x.date.toDate().toLocaleDateString("ar-EG")} | {x.method} | {money(x.amount)}{x.amount>0&&!pays.some(r=>r.reversalOf===x.key)&&<button className="ms-3 text-violet print:hidden" onClick={()=>setReceipt(x.key)}>إيصال</button>}</p>)}
<p className="font-bold">المتبقي: {money(p.price-paid)}</p><p>الحالة: {paid>=p.price?"مدفوعة":paid>0?"مدفوعة جزئياً":"غير مدفوعة"}</p>
<button className="btn print:hidden" onClick={()=>window.print()}>طباعة أو حفظ PDF</button></main>}
