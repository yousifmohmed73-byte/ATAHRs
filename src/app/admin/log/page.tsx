"use client";
import {useState} from "react";
import {collection,doc,increment,writeBatch,serverTimestamp,Timestamp} from "firebase/firestore";
import Guard from "@/components/Guard";
import {auth,db} from "@/lib/firebase";
import {money,useRows,Row} from "@/lib/data";
import {OWNER_UID} from "@/lib/owner";
function Log(){
const pay=useRows("transactions"),exp=useRows("expenses"),users=useRows("users"),projects=useRows("projects");
const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);
if(pay.error||exp.error)return <p>تعذر تحميل السجل.</p>;
if(!pay.ready||!exp.ready)return <p>جارٍ التحميل…</p>;
const who=(uid:string)=>uid===OWNER_UID?"المالك":users.rows.find(u=>u.id===uid)?.data.name||"مدير";
const rows=[...pay.rows.map(r=>({...r,col:"transactions"})),...exp.rows.map(r=>({...r,col:"expenses"}))].sort((a,b)=>b.data.date.toMillis()-a.data.date.toMillis());
async function reverse(r:Row&{col:string}){
if(!confirm(`إلغاء عملية بمبلغ ${money(r.data.amount)}؟`))return;setBusy(true);
const {createdBy,createdAt,date,...rest}=r.data;const b=writeBatch(db);
b.set(doc(collection(db,r.col),"rev_"+r.id),{...rest,amount:-r.data.amount,reversalOf:r.id,date:Timestamp.now(),createdBy:auth.currentUser!.uid,createdAt:serverTimestamp()});
b.set(doc(db,"settings","ledger"),{balance:increment(r.col==="expenses"?r.data.amount:-r.data.amount)},{merge:true});
try{await b.commit();setMsg("تم الإلغاء بقيد عكسي.")}catch{setMsg("لم يتم الإلغاء.")}setBusy(false)}
return <><p role="status">{msg}</p>{!rows.length&&<p>لا توجد عمليات.</p>}
{rows.map(r=>{const d=r.data;const done=rows.some(x=>x.col===r.col&&x.id==="rev_"+r.id);
const name=r.col==="expenses"?"مصروف: "+d.name:"دفعة: "+(projects.rows.find(p=>p.id===d.projectId)?.data.name??"");
return <article key={r.col+r.id} className="card space-y-1"><b>{d.reversalOf?"إلغاء ":""}{name}</b><p>{money(d.amount)} | {d.date.toDate().toLocaleDateString("ar-EG")} | سجلها: {who(d.createdBy)}</p>
{d.amount>0&&(done?<p className="text-white/50">ملغاة</p>:<button className="text-red-400" disabled={busy} onClick={()=>reverse(r)}>إلغاء العملية</button>)}</article>})}</>}
export default function P(){return <Guard role="admin" title="سجل العمليات المالية">{()=><Log/>}</Guard>}
