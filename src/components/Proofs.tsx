"use client";
import {useState} from "react";
import {collection,doc,increment,runTransaction,serverTimestamp} from "firebase/firestore";
import {auth,db} from "@/lib/firebase";
import {money,useRows,Row} from "@/lib/data";
export default function Proofs(){
const proofs=useRows("paymentProofs"),projects=useRows("projects"),pay=useRows("transactions");
const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);
const pending=proofs.rows.filter(p=>p.data.status==="pending");
async function review({id,data}:Row,accept:boolean){
if(accept){const project=projects.rows.find(p=>p.id===data.projectId);
const paid=pay.rows.filter(t=>t.data.projectId===data.projectId).reduce((a,t)=>a+t.data.amount,0);
if(!project||paid+data.amount>project.data.price)return setMsg("المبلغ أكبر من المتبقي.");
if(pay.rows.some(t=>t.data.reference===data.reference)&&!confirm("رقم العملية مسجل من قبل. تقبل رغم ذلك؟"))return}
if(!confirm(accept?"تأكدت من وصول المبلغ؟":"رفض التحويل؟"))return;setBusy(true);
try{await runTransaction(db,async t=>{const ref=doc(db,"paymentProofs",id);
if((await t.get(ref)).data()?.status!=="pending")throw new Error("done");
t.update(ref,{status:accept?"accepted":"rejected",reviewedBy:auth.currentUser!.uid,reviewedAt:serverTimestamp()});
if(accept){t.set(doc(collection(db,"transactions"),id),{projectId:data.projectId,customerId:data.customerId,amount:data.amount,reference:data.reference,method:"تحويل يدوي",date:serverTimestamp(),createdBy:auth.currentUser!.uid,createdAt:serverTimestamp()});
t.set(doc(db,"settings","ledger"),{balance:increment(data.amount)},{merge:true})}});setMsg("تمت المراجعة.")}catch{setMsg("لم تتم المراجعة.")}setBusy(false)}
return <section className="card space-y-2"><h2 className="font-bold">تحويلات بانتظار المراجعة ({pending.length})</h2><p role="status">{msg||proofs.error}</p>
{pending.map(p=><div key={p.id} className="space-y-1 border-t border-white/10 pt-2"><p>{projects.rows.find(x=>x.id===p.data.projectId)?.data.name} | {money(p.data.amount)} | {p.data.reference}</p>
<div className="flex gap-4"><button className="btn" disabled={busy||!pay.ready||!projects.ready} onClick={()=>review(p,true)}>قبول</button><button disabled={busy} onClick={()=>review(p,false)}>رفض</button></div></div>)}</section>}
