"use client";
import {useState} from "react";
import Link from "next/link";
import {useParams} from "next/navigation";
import {addDoc,collection,doc,setDoc,serverTimestamp} from "firebase/firestore";
import Guard from "@/components/Guard";
import {auth,db} from "@/lib/firebase";
import {money,useRows} from "@/lib/data";
function Client({id}:{id:string}){
const users=useRows("users"),projects=useRows("projects",id),requests=useRows("projectRequests",id),pay=useRows("transactions",id),notes=useRows("clientNotes",id),meta=useRows("clientMeta",id);
const [msg,setMsg]=useState("");
const c=users.rows.find(u=>u.id===id)?.data;
if(!users.ready)return <p>{users.error||"جارٍ التحميل…"}</p>;
if(!c)return <p>العميل غير موجود.</p>;
async function add(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;
try{await addDoc(collection(db,"clientNotes"),{customerId:id,text:String(new FormData(form).get("text")),createdBy:auth.currentUser!.uid,createdAt:serverTimestamp()});form.reset();setMsg("تم الحفظ.")}catch{setMsg("لم يتم الحفظ.")}}
return <><div className="card"><b>{c.name}</b><p>{c.company}</p><p><bdi dir="ltr">{c.email} | {c.phone}</bdi></p></div>
<select aria-label="تصنيف العميل" className="input [&>option]:text-navy" value={meta.rows[0]?.data.category??""} onChange={e=>setDoc(doc(db,"clientMeta",id),{customerId:id,category:e.target.value}).catch(()=>setMsg("لم يتم الحفظ."))}>{["","محتمل","حالي","مميز","متوقف"].map(x=><option key={x} value={x}>{x||"بدون تصنيف"}</option>)}</select>
<h2 className="font-bold">المشاريع</h2>{projects.rows.map(p=><p key={p.id}><Link className="text-violet" href={`/project/${p.id}`}>{p.data.name}</Link> | {money(p.data.price)} | <Link className="text-violet" href={`/chat/${p.id}`}>المحادثة</Link></p>)}
<h2 className="font-bold">الطلبات</h2>{requests.rows.map(r=><p key={r.id}>{r.data.name} ({r.data.type})</p>)}
<h2 className="font-bold">المدفوعات</h2>{pay.rows.map(t=><p key={t.id}>{t.data.date?.toDate().toLocaleDateString("ar-EG")} | {money(t.data.amount)} | {t.data.method}</p>)}
<form onSubmit={add} className="card space-y-2"><h2 className="font-bold">ملاحظات داخلية (العميل لا يراها)</h2>{notes.rows.map(n=><p key={n.id} className="whitespace-pre-wrap">{n.data.text}</p>)}<textarea name="text" className="input" required maxLength={2000}/><button className="btn">إضافة ملاحظة</button></form><p role="status">{msg||notes.error||meta.error}</p></>}
export default function P(){const {id}=useParams<{id:string}>();return <Guard role="admin" title="ملف العميل">{()=><Client id={id}/>}</Guard>}
