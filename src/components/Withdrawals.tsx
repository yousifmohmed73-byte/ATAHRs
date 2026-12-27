"use client";
import {useState} from "react";
import {collection,doc,runTransaction,serverTimestamp} from "firebase/firestore";
import {auth,db} from "@/lib/firebase";
import {money,useRows} from "@/lib/data";
const people=[["youssef","يوسف"],["partner","الشريك"]];
export default function Withdrawals(){
const dist=useRows("profitDistributions"),taken=useRows("withdrawals");
const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);
if(dist.error||taken.error)return <p>تعذر تحميل المسحوبات.</p>;
if(!dist.ready||!taken.ready)return <p>جارٍ التحميل…</p>;
const share=(k:string)=>dist.rows.reduce((a,r)=>a+r.data[k],0);
const out=(k:string)=>taken.rows.filter(r=>r.data.person===k).reduce((a,r)=>a+r.data.amount,0);
async function add(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;const f=new FormData(form);
const person=String(f.get("person")),amount=Math.round(Number(f.get("amount"))*100);setBusy(true);
try{await runTransaction(db,async t=>{const ledger=doc(db,"settings","ledger");
const before=(await t.get(ledger)).data()?.["out_"+person]??0;
if(before+amount>share(person))throw new Error("over");
t.set(doc(collection(db,"withdrawals")),{person,amount,createdBy:auth.currentUser!.uid,createdAt:serverTimestamp()});
t.set(ledger,{["out_"+person]:before+amount},{merge:true})});form.reset();setMsg("تم تسجيل السحب.")}
catch(err){setMsg(err instanceof Error&&err.message==="over"?"المبلغ أكبر من المستحق.":"لم يتم التسجيل.")}setBusy(false)}
return <form onSubmit={add} className="card space-y-2"><h2 className="font-bold">المسحوبات</h2>
{people.map(([k,n])=><p key={k} className="text-sm">{n}: النصيب {money(share(k))} | المسحوب {money(out(k))} | المستحق {money(share(k)-out(k))}</p>)}
<select aria-label="الشريك" name="person" className="input [&>option]:text-navy">{people.map(([k,n])=><option key={k} value={k}>{n}</option>)}</select>
<input name="amount" type="number" min="0.01" step="0.01" className="input" placeholder="المبلغ المسحوب (ج.م)" required/><button className="btn" disabled={busy}>تسجيل السحب</button><p role="status">{msg}</p></form>}
