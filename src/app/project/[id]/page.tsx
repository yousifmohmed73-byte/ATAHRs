
"use client";
import {useEffect,useState} from "react";
import {useParams} from "next/navigation";
import {doc,getDoc,onSnapshot,updateDoc,serverTimestamp,DocumentData} from "firebase/firestore";
import {db} from "@/lib/firebase";
import {useProject} from "@/lib/project";
import Phases from "@/components/Phases";
import Support from "@/components/Support";
import Review from "@/components/Review";
import ContractPanel from "@/components/ContractPanel";
import {OWNER_UID} from "@/lib/owner";
const fields=[["assignee","المسؤول","text"],["dueDate","موعد التسليم","date"],["previewUrl","رابط المعاينة","url"],["clientNote","ملاحظة يراها العميل","text"]];
function View({id,project,uid}:{id:string;project:DocumentData;uid:string}){
const [p,setP]=useState(project);const [admin,setAdmin]=useState(uid===OWNER_UID);const [msg,setMsg]=useState("");
useEffect(()=>{getDoc(doc(db,"users",uid)).then(s=>{if(s.data()?.role==="admin")setAdmin(true)}).catch(()=>{})},[uid]);
useEffect(()=>onSnapshot(doc(db,"projects",id),s=>{const d=s.data();if(d)setP(d)},()=>setMsg("تعذر التحديث.")),[id]);
async function save(e:React.FormEvent<HTMLFormElement>){
e.preventDefault();
const form=e.currentTarget;
const f:Record<string,string>={};
new FormData(form).forEach((value,key)=>{
f[key]=String(value);
});
if(f.previewUrl&&!f.previewUrl.startsWith("https://"))return setMsg("الرابط لازم يبدأ بـ https://");
try{await updateDoc(doc(db,"projects",id),{...f,updatedAt:serverTimestamp()});setP({...p,...f});setMsg("تم الحفظ.")}catch{setMsg("لم يتم الحفظ.")}}
return <main className="mx-auto max-w-2xl space-y-3 p-5"><a className="text-violet" href={admin?"/admin":"/client"}>رجوع</a><h1 className="text-2xl font-bold">{p.name}</h1>
<p>الإنجاز: {p.progress}%</p>
{fields.slice(0,2).map(([k,l])=><p key={k}>{l}: {p[k]||"لم يحدد بعد"}</p>)}
{p.clientNote&&<p className="card whitespace-pre-wrap">{p.clientNote}</p>}
{p.previewUrl&&<a className="btn" href={p.previewUrl} target="_blank" rel="noreferrer">معاينة الموقع</a>}
<ContractPanel id={id} p={p} admin={admin}/>
<Phases id={id} p={p} admin={admin}/>
<Support id={id} p={p} admin={admin} uid={uid}/>
<Review id={id} p={p} admin={admin}/>
{admin&&<form onSubmit={save} className="card space-y-2">{fields.map(([k,l,t])=><label key={k} className="block text-sm">{l}<input name={k} type={t} className="input" defaultValue={p[k]??""}/></label>)}<button className="btn">حفظ</button><p role="status">{msg}</p></form>}</main>}
export default function P(){const {id}=useParams<{id:string}>();const {project,uid,error}=useProject(id);
if(error)return <p className="p-8">{error}</p>;
if(!project||!uid)return <p className="p-8">جارٍ التحميل…</p>;
return <View key={id} id={id} project={project} uid={uid}/>}
