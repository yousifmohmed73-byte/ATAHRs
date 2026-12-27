"use client";
import {useEffect,useState} from "react";
import {doc,getDoc,setDoc} from "firebase/firestore";
import {db} from "@/lib/firebase";
export default function PaymentInfo(){
const [info,setInfo]=useState<string|null>(null);const [msg,setMsg]=useState("");
useEffect(()=>{getDoc(doc(db,"settings","payment")).then(s=>setInfo(s.data()?.info??"")).catch(()=>setMsg("تعذر التحميل."))},[]);
if(info===null)return <p>{msg||"جارٍ التحميل…"}</p>;
return <section className="card space-y-2"><h2 className="font-bold">بيانات استقبال الدفع</h2>
<textarea aria-label="بيانات الدفع" className="input" rows={4} value={info} onChange={e=>setInfo(e.target.value)} placeholder="رقم المحفظة أو InstaPay أو الحساب البنكي واسم صاحبه"/>
<button className="btn" onClick={()=>setDoc(doc(db,"settings","payment"),{info:info.trim()}).then(()=>setMsg("تم الحفظ.")).catch(()=>setMsg("لم يتم الحفظ."))}>حفظ</button><p role="status">{msg}</p></section>}
