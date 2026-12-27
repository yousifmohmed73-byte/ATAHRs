"use client";
import {useEffect,useState} from "react";
import {collection,doc,getDoc,onSnapshot,query,where,setDoc,updateDoc,writeBatch,serverTimestamp,DocumentData} from "firebase/firestore";
import {db} from "@/lib/firebase";
import {normalize} from "@/lib/contact";
export default function Review({id,p,admin}:{id:string;p:DocumentData;admin:boolean}){
const [notes,setNotes]=useState<DocumentData[]>([]);const [review,setReview]=useState<DocumentData|null|undefined>(undefined);
const [phone,setPhone]=useState("");const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);const [editing,setEditing]=useState(false);
useEffect(()=>{const fail=()=>setMsg("تعذر التحميل. تأكد من نشر قواعد الأمان الجديدة.");
const a=onSnapshot(query(collection(db,"revisions"),where("customerId","==",p.customerId),where("projectId","==",id)),s=>setNotes(s.docs.map(d=>({key:d.id,...d.data({serverTimestamps:"estimate"})} as DocumentData)).sort((x,y)=>y.createdAt.toMillis()-x.createdAt.toMillis())),fail);
const b=onSnapshot(query(collection(db,"reviews"),where("customerId","==",p.customerId),where("projectId","==",id)),s=>setReview(s.docs[0]?.data()??null),fail);
return()=>{a();b()}},[id,p.customerId]);
useEffect(()=>{if(admin)getDoc(doc(db,"users",p.customerId)).then(s=>setPhone(normalize(s.data()?.phone??""))).catch(()=>{})},[admin,p.customerId]);
async function run(job:()=>Promise<unknown>,ok:string){setBusy(true);try{await job();setMsg(ok)}catch{setMsg("لم يتم الحفظ.")}setBusy(false)}
function decide(status:"completed"|"in_progress",text?:string){const b=writeBatch(db);
b.update(doc(db,"projects",id),{status,...(status==="completed"?{progress:100}:{}),updatedAt:serverTimestamp()});
if(text)b.set(doc(collection(db,"revisions")),{projectId:id,customerId:p.customerId,text,createdAt:serverTimestamp()});
return b.commit()}
function revise(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;const text=String(new FormData(form).get("text")).trim();
if(text)run(async()=>{await decide("in_progress",text);form.reset();setEditing(false)},"وصلنا طلب التعديل.")}
function rate(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);
run(()=>setDoc(doc(db,"reviews",id),{projectId:id,customerId:p.customerId,rating:Number(f.get("rating")),comment:String(f.get("comment")),createdAt:serverTimestamp()}),"شكراً على تقييمك.")}
const link=()=>`https://wa.me/${phone}?text=${encodeURIComponent(`مشروعك "${p.name}" جاهز للمراجعة: ${window.location.href}`)}`;
return <section className="space-y-3"><p role="status">{msg}</p>
{admin&&p.status!=="client_review"&&p.status!=="completed"&&p.status!=="cancelled"&&<button className="btn" disabled={busy||!p.previewUrl} onClick={()=>run(()=>updateDoc(doc(db,"projects",id),{status:"client_review",updatedAt:serverTimestamp()}),"تم إرسال المشروع لمراجعة العميل.")}>إرسال للعميل للمراجعة (احفظ رابط المعاينة أولاً)</button>}
{admin&&p.status==="client_review"&&<button className="btn ms-3" onClick={()=>navigator.clipboard.writeText(window.location.href).then(()=>setMsg("تم نسخ الرابط.")).catch(()=>setMsg("انسخ الرابط من شريط العنوان."))}>نسخ رابط العميل</button>}
{admin&&p.status==="client_review"&&phone&&<button className="btn" onClick={()=>window.open(link(),"_blank")}>ابعت للعميل على واتساب</button>}
{!admin&&p.status==="client_review"&&<div className="card space-y-3"><h2 className="font-bold">راجع الموقع وقولنا رأيك</h2>
<button className="btn" disabled={busy} onClick={()=>confirm("تأكيد إن الموقع تمام ومش محتاج تعديل؟")&&run(()=>decide("completed"),"تم تأكيد الاستلام.")}>تأكيد الاستلام</button>
<button type="button" className="btn ms-3" aria-expanded={editing} onClick={()=>setEditing(!editing)}>تعديل</button>
{editing&&<form onSubmit={revise} className="space-y-2"><textarea autoFocus name="text" className="input" placeholder="اكتب التعديلات المطلوبة" required maxLength={2000}/><button className="btn" disabled={busy}>إرسال التعديل</button></form>}</div>}
{p.status==="completed"&&review===null&&!admin&&<form onSubmit={rate} className="card space-y-2"><h2 className="font-bold">قيّم تجربتك</h2>
<select aria-label="التقييم" name="rating" className="input [&>option]:text-navy">{[5,4,3,2,1].map(n=><option key={n} value={n}>{"★".repeat(n)} ({n} من 5)</option>)}</select>
<textarea name="comment" className="input" placeholder="رأيك (اختياري)" maxLength={1000}/><button className="btn" disabled={busy}>إرسال التقييم</button></form>}
{review&&<div className="card"><b>تقييم العميل: {"★".repeat(review.rating)} ({review.rating} من 5)</b><p>{review.comment}</p></div>}
{notes.length>0&&<div className="card space-y-2"><h2 className="font-bold">طلبات التعديل</h2>{notes.map(n=><p key={n.key} className="whitespace-pre-wrap">{n.text}</p>)}</div>}</section>}
