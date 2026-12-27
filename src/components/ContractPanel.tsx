"use client";
import {useEffect,useState} from "react";
import {doc,onSnapshot,setDoc,updateDoc,serverTimestamp,DocumentData} from "firebase/firestore";
import {db,auth} from "@/lib/firebase";
import {money} from "@/lib/data";

export default function ContractPanel({id,p,admin}:{id:string;p:DocumentData;admin:boolean}){
 const [contract,setContract]=useState<DocumentData|null>(null);
 const [ready,setReady]=useState(false);const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);
 useEffect(()=>onSnapshot(doc(db,"contracts",id),s=>{setContract(s.exists()?s.data():null);setReady(true)},()=>{setMsg("تعذر تحميل العقد.");setReady(true)}),[id]);
 async function create(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const f=Object.fromEntries(new FormData(e.currentTarget)) as Record<string,string>;
  if(contract?.status==="accepted")return setMsg("العقد المعتمد لا يمكن استبداله؛ أنشئ ملحقًا موثقًا.");
  setBusy(true);try{await setDoc(doc(db,"contracts",id),{projectId:id,customerId:p.customerId,customerName:p.customerName,projectName:p.name,price:p.price,currency:"EGP",scope:f.scope,deliverables:f.deliverables,duration:f.duration,paymentTerms:f.paymentTerms,revisions:f.revisions,warranty:f.warranty,status:"sent",createdBy:auth.currentUser?.uid,createdAt:serverTimestamp(),sentAt:serverTimestamp()});setMsg("تم إرسال العقد للعميل.")}catch{setMsg("تعذر إرسال العقد. راجع صلاحيات Firebase.")}finally{setBusy(false)}}
 async function answer(status:"accepted"|"rejected"){if(!confirm(status==="accepted"?"هل توافق على العقد؟":"هل تريد رفض العقد؟"))return;setBusy(true);try{await updateDoc(doc(db,"contracts",id),{status,respondedAt:serverTimestamp(),respondedBy:auth.currentUser?.uid});setMsg(status==="accepted"?"تم تسجيل موافقتك.":"تم تسجيل رفض العقد.")}catch{setMsg("تعذر تسجيل الرد.")}finally{setBusy(false)}}
 if(!ready)return <section className="card">جارٍ تحميل العقد…</section>;
 return <section className="card space-y-3"><h2 className="font-bold text-lg">العقد والاتفاق</h2>
 {!contract&&admin&&<form onSubmit={create} className="space-y-2"><p className="text-sm text-white/70">إنشاء عقد مرتبط بالمشروع والعميل. راجع البنود قبل الإرسال.</p><textarea name="scope" className="input" placeholder="نطاق العمل بالتفصيل" required maxLength={5000}/><textarea name="deliverables" className="input" placeholder="التسليمات المتفق عليها" required maxLength={3000}/><input name="duration" className="input" placeholder="مدة التنفيذ" required maxLength={100}/><textarea name="paymentTerms" className="input" placeholder="شروط ومواعيد الدفع" required maxLength={2000}/><input name="revisions" className="input" placeholder="عدد التعديلات المشمولة" required maxLength={100}/><textarea name="warranty" className="input" placeholder="الضمان والدعم بعد التسليم" required maxLength={2000}/><button className="btn" disabled={busy}>إرسال العقد للعميل</button></form>}
 {contract&&<div className="space-y-2"><p><b>المشروع:</b> {contract.projectName}</p><p><b>العميل:</b> {contract.customerName}</p><p><b>قيمة العقد:</b> {money(contract.price)}</p><p><b>نطاق العمل:</b></p><p className="whitespace-pre-wrap">{contract.scope}</p><p><b>التسليمات:</b></p><p className="whitespace-pre-wrap">{contract.deliverables}</p><p><b>المدة:</b> {contract.duration}</p><p><b>شروط الدفع:</b></p><p className="whitespace-pre-wrap">{contract.paymentTerms}</p><p><b>التعديلات:</b> {contract.revisions}</p><p><b>الضمان والدعم:</b></p><p className="whitespace-pre-wrap">{contract.warranty}</p><p className="text-violet">الحالة: {({sent:"بانتظار موافقة العميل",accepted:"تمت الموافقة",rejected:"مرفوض"} as Record<string,string>)[contract.status]??contract.status}</p>
 {contract.status==="sent"&&!admin&&<div className="flex flex-wrap gap-2"><button className="btn" disabled={busy} onClick={()=>answer("accepted")}>أوافق على العقد</button><button disabled={busy} onClick={()=>answer("rejected")}>رفض العقد</button></div>}
 {contract.status==="accepted"&&<p className="text-sm">تم تسجيل الموافقة. أي تغيير في الاتفاق يحتاج ملحقًا جديدًا موثقًا.</p>}
 </div>}
 <p role="status" className="text-sm">{msg}</p></section>
}
