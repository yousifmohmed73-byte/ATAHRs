"use client";
import {useState} from "react";
import {doc,setDoc} from "firebase/firestore";
import Guard from "@/components/Guard";
import {db} from "@/lib/firebase";
import {Contact,normalize,useContacts} from "@/lib/contact";
import PaymentInfo from "@/components/PaymentInfo";
function Settings(){
const {list,ready}=useContacts();const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);
async function save(numbers:Contact[]){setBusy(true);
try{await setDoc(doc(db,"settings","contact"),{numbers});setMsg("تم الحفظ.");return true}catch{setMsg("لم يتم الحفظ. تأكد من نشر قواعد الأمان الجديدة.");return false}finally{setBusy(false)}}
async function add(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;const f=new FormData(form);
const phone=normalize(String(f.get("phone")));
if(phone.length<10||phone.length>15)return setMsg("رقم غير صحيح.");
if(list.some(c=>c.phone===phone))return setMsg("الرقم مضاف بالفعل.");
if(await save([...list,{label:String(f.get("label")),phone}]))form.reset()}
if(!ready)return <p>جارٍ التحميل…</p>;
return <section className="card space-y-3"><h2 className="font-bold">أرقام التواصل</h2>
{list.map(c=><p key={c.phone} className="flex justify-between gap-3"><span>{c.label}: <bdi dir="ltr">+{c.phone}</bdi></span><button disabled={busy} className="text-red-400" onClick={()=>confirm("حذف الرقم؟")&&save(list.filter(x=>x.phone!==c.phone))}>حذف</button></p>)}
<form onSubmit={add} className="space-y-2"><input name="label" className="input" placeholder="الاسم، مثل: المبيعات" required maxLength={30}/><input name="phone" type="tel" className="input" placeholder="رقم الواتساب" required/><button className="btn" disabled={busy}>إضافة رقم</button></form><p role="status">{msg}</p></section>}
export default function P(){return <Guard role="admin" title="الإعدادات">{()=><><Settings/><PaymentInfo/></>}</Guard>}
