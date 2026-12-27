"use client";
import {useEffect,useState} from "react";
import {addDoc,collection,doc,onSnapshot,serverTimestamp} from "firebase/firestore";
import {db} from "@/lib/firebase";
import {money,useRows} from "@/lib/data";
const label:Record<string,string>={pending:"قيد المراجعة",accepted:"مقبول",rejected:"مرفوض"};
export default function Payments({uid}:{uid:string}){
const projects=useRows("projects",uid),pay=useRows("transactions",uid),proofs=useRows("paymentProofs",uid);
const [info,setInfo]=useState("");const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);
useEffect(()=>onSnapshot(doc(db,"settings","payment"),s=>setInfo(s.data()?.info??""),()=>setMsg("تعذر تحميل بيانات الدفع.")),[]);
async function send(e:React.FormEvent<HTMLFormElement>,projectId:string,remaining:number){e.preventDefault();const form=e.currentTarget;const f=new FormData(form);
const amount=Math.round(Number(f.get("amount"))*100);if(amount>remaining)return setMsg("المبلغ أكبر من المتبقي.");setBusy(true);
try{await addDoc(collection(db,"paymentProofs"),{projectId,customerId:uid,amount,reference:String(f.get("reference")),status:"pending",createdAt:serverTimestamp()});form.reset();setMsg("تم إرسال بيانات التحويل للمراجعة.")}catch{setMsg("لم يتم الإرسال.")}setBusy(false)}
return <><h2 className="font-bold">المدفوعات</h2><p role="status">{msg||pay.error||proofs.error}</p>
{info&&<p className="card whitespace-pre-wrap">{info}</p>}
{pay.ready&&proofs.ready&&projects.rows.map(p=>{const remaining=p.data.price-pay.rows.filter(x=>x.data.projectId===p.id).reduce((a,x)=>a+x.data.amount,0);
const mine=proofs.rows.filter(x=>x.data.projectId===p.id);
return <article key={p.id} className="card space-y-2"><b>{p.data.name}</b><p>المدفوع {money(p.data.price-remaining)} | المتبقي {money(remaining)}</p>
{mine.map(x=><p key={x.id} className="text-sm">{money(x.data.amount)} ({x.data.reference}): {label[x.data.status]}</p>)}
{info&&remaining>0&&p.data.status!=="cancelled"&&!mine.some(x=>x.data.status==="pending")&&<form onSubmit={e=>send(e,p.id,remaining)} className="space-y-2"><input name="amount" type="number" min="0.01" step="0.01" className="input" placeholder="المبلغ المحول" required/><input name="reference" className="input" placeholder="رقم العملية" required maxLength={100}/><button className="btn" disabled={busy}>إرسال للمراجعة</button></form>}</article>})}</>}
